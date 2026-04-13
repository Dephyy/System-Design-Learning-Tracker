from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    KnowledgeBaseEntryViewSet,
    PracticeLogViewSet,
    PracticeProblemViewSet,
    StudyLogViewSet,
    StudyPlanWeekViewSet,
    TopicViewSet,
)
from .views_analytics import AnalyticsOverviewView

router = DefaultRouter()
router.register("topics", TopicViewSet, basename="topic")
router.register("study-logs", StudyLogViewSet, basename="study-log")
router.register("practice-problems", PracticeProblemViewSet, basename="practice-problem")
router.register("practice-logs", PracticeLogViewSet, basename="practice-log")
router.register("knowledge-base", KnowledgeBaseEntryViewSet, basename="knowledge-base")
router.register("study-plan-weeks", StudyPlanWeekViewSet, basename="study-plan-week")

urlpatterns = [
    path("analytics/overview/", AnalyticsOverviewView.as_view(), name="analytics-overview"),
] + router.urls
