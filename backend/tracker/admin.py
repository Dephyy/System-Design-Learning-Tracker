from django.contrib import admin

from .models import (
    KnowledgeBaseEntry,
    PracticeLog,
    PracticeProblem,
    StudyLog,
    StudyPlanWeek,
    Topic,
)


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "difficulty", "updated_at")
    list_filter = ("category", "difficulty")
    search_fields = ("title", "study_overview", "key_points")
    fieldsets = (
        (None, {"fields": ("title", "category", "difficulty")}),
        (
            "Study guide",
            {"fields": ("study_overview", "key_points", "how_to_study", "suggested_resources")},
        ),
    )


@admin.register(StudyLog)
class StudyLogAdmin(admin.ModelAdmin):
    list_display = ("user", "topic", "date_studied", "confidence", "status", "updated_at")
    list_filter = ("status", "date_studied")
    search_fields = ("user__email", "topic__title", "notes")
    raw_id_fields = ("user", "topic")


@admin.register(PracticeProblem)
class PracticeProblemAdmin(admin.ModelAdmin):
    list_display = ("title", "problem_type", "difficulty", "updated_at")
    list_filter = ("problem_type", "difficulty")
    search_fields = ("title",)


@admin.register(PracticeLog)
class PracticeLogAdmin(admin.ModelAdmin):
    list_display = ("user", "problem", "self_evaluation_score", "updated_at")
    search_fields = ("user__email", "problem__title", "solution_notes")
    raw_id_fields = ("user", "problem")


@admin.register(KnowledgeBaseEntry)
class KnowledgeBaseEntryAdmin(admin.ModelAdmin):
    list_display = ("concept_name", "user", "updated_at")
    search_fields = ("concept_name", "definition")
    raw_id_fields = ("user",)


@admin.register(StudyPlanWeek)
class StudyPlanWeekAdmin(admin.ModelAdmin):
    list_display = ("user", "year", "week_number", "completion_percent", "updated_at")
    list_filter = ("year",)
    search_fields = ("user__email", "notes")
    raw_id_fields = ("user",)
