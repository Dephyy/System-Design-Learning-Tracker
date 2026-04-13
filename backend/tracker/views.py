from rest_framework import filters, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import (
    KnowledgeBaseEntry,
    PracticeLog,
    PracticeProblem,
    StudyLog,
    StudyPlanWeek,
    Topic,
)
from .serializers import (
    KnowledgeBaseEntrySerializer,
    PracticeLogSerializer,
    PracticeProblemSerializer,
    StudyLogSerializer,
    StudyPlanWeekSerializer,
    TopicSerializer,
)


class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.all()
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title"]
    ordering_fields = ["title", "category", "difficulty", "created_at"]
    ordering = ["title"]


class StudyLogViewSet(viewsets.ModelViewSet):
    serializer_class = StudyLogSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ["date_studied", "created_at", "confidence"]
    ordering = ["-date_studied", "-created_at"]

    def get_queryset(self):
        return StudyLog.objects.filter(user=self.request.user).select_related("topic")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class PracticeProblemViewSet(viewsets.ModelViewSet):
    queryset = PracticeProblem.objects.all()
    serializer_class = PracticeProblemSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title"]
    ordering_fields = ["title", "problem_type", "difficulty", "created_at"]
    ordering = ["title"]


class PracticeLogViewSet(viewsets.ModelViewSet):
    serializer_class = PracticeLogSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ["created_at", "self_evaluation_score"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return PracticeLog.objects.filter(user=self.request.user).select_related("problem")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class KnowledgeBaseEntryViewSet(viewsets.ModelViewSet):
    serializer_class = KnowledgeBaseEntrySerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["concept_name", "definition"]
    ordering_fields = ["concept_name", "created_at", "updated_at"]
    ordering = ["concept_name"]

    def get_queryset(self):
        return KnowledgeBaseEntry.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class StudyPlanWeekViewSet(viewsets.ModelViewSet):
    serializer_class = StudyPlanWeekSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ["year", "week_number", "created_at"]
    ordering = ["-year", "-week_number"]

    def get_queryset(self):
        return StudyPlanWeek.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
