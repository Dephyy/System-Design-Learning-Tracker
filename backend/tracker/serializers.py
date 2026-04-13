from rest_framework import serializers

from .models import (
    KnowledgeBaseEntry,
    PracticeLog,
    PracticeProblem,
    StudyLog,
    StudyPlanWeek,
    Topic,
)


class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = (
            "id",
            "title",
            "category",
            "difficulty",
            "study_overview",
            "key_points",
            "how_to_study",
            "suggested_resources",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class StudyLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyLog
        fields = (
            "id",
            "user",
            "topic",
            "date_studied",
            "time_spent_minutes",
            "resource_used",
            "notes",
            "confidence",
            "status",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")


class PracticeProblemSerializer(serializers.ModelSerializer):
    class Meta:
        model = PracticeProblem
        fields = (
            "id",
            "title",
            "problem_type",
            "difficulty",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class PracticeLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = PracticeLog
        fields = (
            "id",
            "user",
            "problem",
            "requirements_written",
            "components",
            "diagram_link",
            "solution_notes",
            "time_taken_minutes",
            "difficulty_rating",
            "self_evaluation_score",
            "improvements_needed",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")

    def validate_components(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("components must be a JSON array.")
        for item in value:
            if not isinstance(item, str):
                raise serializers.ValidationError("Each component must be a string.")
        return value


class KnowledgeBaseEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeBaseEntry
        fields = (
            "id",
            "user",
            "concept_name",
            "definition",
            "real_world_analogy",
            "when_to_use",
            "pros",
            "cons",
            "example_systems",
            "related_concepts",
            "diagram_url",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")


class StudyPlanWeekSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyPlanWeek
        fields = (
            "id",
            "user",
            "year",
            "week_number",
            "topics_planned",
            "topics_completed",
            "completion_percent",
            "notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")
