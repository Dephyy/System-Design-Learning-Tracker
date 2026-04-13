"""Shared helpers to load curriculum topics and knowledge rows (no sample logs)."""

from __future__ import annotations

from django.contrib.auth import get_user_model

from tracker.models import KnowledgeBaseEntry, Topic
from tracker.seed_content import SEED_KNOWLEDGE, SEED_TOPICS


def populate_topics() -> tuple[int, int]:
    """
    Upsert catalog topics including study-guide fields.
    Returns (created_count, existing_rows_updated_count approximated as non-created).
    """
    created = 0
    for row in SEED_TOPICS:
        _obj, was_created = Topic.objects.update_or_create(
            title=row["title"],
            category=row["category"],
            defaults={
                "difficulty": row["difficulty"],
                "study_overview": row["study_overview"],
                "key_points": row["key_points"],
                "how_to_study": row["how_to_study"],
                "suggested_resources": row["suggested_resources"],
            },
        )
        if was_created:
            created += 1
    skipped = len(SEED_TOPICS) - created
    return created, skipped


def populate_knowledge_for_user(user) -> tuple[int, int]:
    """Upsert wiki entries for one user. Returns (created, updated)."""
    created = 0
    updated = 0
    for row in SEED_KNOWLEDGE:
        defaults = {
            "definition": row["definition"],
            "real_world_analogy": row.get("real_world_analogy", ""),
            "when_to_use": row.get("when_to_use", ""),
            "pros": row.get("pros", ""),
            "cons": row.get("cons", ""),
            "example_systems": row.get("example_systems", ""),
            "related_concepts": row.get("related_concepts", ""),
        }
        _obj, was_created = KnowledgeBaseEntry.objects.update_or_create(
            user=user,
            concept_name=row["concept_name"],
            defaults=defaults,
        )
        if was_created:
            created += 1
        else:
            updated += 1
    return created, updated


def resolve_user(email: str):
    User = get_user_model()
    try:
        return User.objects.get(email=email)
    except User.DoesNotExist as exc:
        raise ValueError(f"No user with email {email!r}. Register first, then run this command.") from exc
