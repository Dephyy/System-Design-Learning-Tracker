"""Aggregate metrics for the Phase 3 analytics dashboard."""

from __future__ import annotations

from django.db.models import Avg, Sum
from django.db.models.functions import TruncWeek
from django.utils import timezone

from .models import (
    KnowledgeBaseEntry,
    PracticeLog,
    PracticeProblem,
    StudyLog,
    StudyStatus,
    Topic,
    TopicCategory,
)


def _week_key(dt) -> str:
    if dt is None:
        return ""
    if hasattr(dt, "date"):
        return dt.date().isoformat()
    return str(dt)[:10]


def _category_label(code: str) -> str:
    if not code:
        return ""
    mapping = dict(TopicCategory.choices)
    return str(mapping.get(code, code))


def build_analytics_overview(user) -> dict:
    """Return serializable analytics for one user."""
    now = timezone.now()
    study_qs = StudyLog.objects.filter(user=user).select_related("topic")

    distinct_topics = study_qs.values("topic_id").distinct().count()
    study_sessions = study_qs.count()
    topics_mastered_sessions = study_qs.filter(status=StudyStatus.MASTERED).count()

    avg_conf = study_qs.aggregate(v=Avg("confidence"))["v"]
    avg_confidence = round(float(avg_conf), 2) if avg_conf is not None else None

    # DateField + TruncWeek: omit tzinfo (required for DateTimeField only; SQLite compatible).
    by_week = (
        study_qs.annotate(week=TruncWeek("date_studied"))
        .values("week")
        .annotate(minutes=Sum("time_spent_minutes"))
        .order_by("week")
    )
    study_minutes_by_week = [
        {"week": _week_key(row["week"]), "minutes": int(row["minutes"] or 0)}
        for row in by_week
    ]

    conf_by_week = (
        study_qs.annotate(week=TruncWeek("date_studied"))
        .values("week")
        .annotate(avg_confidence=Avg("confidence"))
        .order_by("week")
    )
    confidence_by_week = [
        {
            "week": _week_key(row["week"]),
            "avg_confidence": round(float(row["avg_confidence"]), 2)
            if row["avg_confidence"] is not None
            else None,
        }
        for row in conf_by_week
    ]

    cat_rows = (
        study_qs.values("topic__category")
        .annotate(minutes=Sum("time_spent_minutes"))
        .order_by("-minutes")
    )
    category_minutes = [
        {
            "category": row["topic__category"] or "",
            "label": _category_label(row["topic__category"] or ""),
            "minutes": int(row["minutes"] or 0),
        }
        for row in cat_rows
    ]

    # Cumulative mastered sessions over time (one point per calendar day)
    mastered_dates = StudyLog.objects.filter(user=user, status=StudyStatus.MASTERED).order_by(
        "date_studied"
    ).values_list("date_studied", flat=True)
    counts_by_date: dict = {}
    for d in mastered_dates:
        counts_by_date[d] = counts_by_date.get(d, 0) + 1

    mastered_cumulative: list[dict] = []
    cum = 0
    for d in sorted(counts_by_date.keys()):
        cum += counts_by_date[d]
        mastered_cumulative.append({"date": d.isoformat(), "cumulative_mastered": cum})

    practice_sessions = PracticeLog.objects.filter(user=user).count()
    knowledge_entries = KnowledgeBaseEntry.objects.filter(user=user).count()
    catalog_problems = PracticeProblem.objects.count()
    catalog_topics = Topic.objects.count()

    return {
        "generated_at": now.isoformat(),
        "totals": {
            "catalog_topics": catalog_topics,
            "distinct_topics_studied": distinct_topics,
            "study_sessions": study_sessions,
            "sessions_marked_mastered": topics_mastered_sessions,
            "practice_problems_catalog": catalog_problems,
            "practice_sessions": practice_sessions,
            "knowledge_entries": knowledge_entries,
        },
        "averages": {
            "confidence": avg_confidence,
        },
        "study_minutes_by_week": study_minutes_by_week,
        "confidence_by_week": confidence_by_week,
        "category_minutes": category_minutes,
        "mastered_cumulative": mastered_cumulative,
    }
