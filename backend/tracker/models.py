from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class TopicCategory(models.TextChoices):
    FUNDAMENTALS = "fundamentals", "Fundamentals"
    DATABASES = "databases", "Databases"
    SCALABILITY = "scalability", "Scalability"
    ARCHITECTURE = "architecture", "Architecture"


class DifficultyLevel(models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    INTERMEDIATE = "intermediate", "Intermediate"
    ADVANCED = "advanced", "Advanced"


class StudyStatus(models.TextChoices):
    NOT_STARTED = "not_started", "Not Started"
    IN_PROGRESS = "in_progress", "In Progress"
    MASTERED = "mastered", "Mastered"


class PracticeType(models.TextChoices):
    INTERVIEW = "interview", "Interview-style"
    REAL_WORLD = "real_world", "Real-world system"


class Topic(models.Model):
    """Shared topic catalog; study sessions reference these rows."""

    title = models.CharField(max_length=255)
    category = models.CharField(max_length=32, choices=TopicCategory.choices)
    difficulty = models.CharField(max_length=16, choices=DifficultyLevel.choices)
    study_overview = models.TextField(
        blank=True,
        help_text="What this topic is about and why it matters for interviews.",
    )
    key_points = models.TextField(
        blank=True,
        help_text="Must-know ideas, trade-offs, and interview hooks (plain text / bullets).",
    )
    how_to_study = models.TextField(
        blank=True,
        help_text="Suggested drills: reading, diagrams, flashcards, timed explanations.",
    )
    suggested_resources = models.TextField(
        blank=True,
        help_text="Books, articles, docs, or search queries to start from.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("title",)
        constraints = [
            models.UniqueConstraint(
                fields=("title", "category"),
                name="tracker_topic_unique_title_category",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.title} ({self.get_category_display()})"


class StudyLog(models.Model):
    """A single study session for a topic."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="study_logs")
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="study_logs")
    date_studied = models.DateField()
    time_spent_minutes = models.PositiveIntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(24 * 60)],
    )
    resource_used = models.CharField(max_length=500, blank=True)
    notes = models.TextField(blank=True)
    confidence = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="1–5 self-rated confidence.",
    )
    status = models.CharField(max_length=16, choices=StudyStatus.choices, default=StudyStatus.IN_PROGRESS)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-date_studied", "-created_at")

    def __str__(self) -> str:
        return f"{self.user.email} — {self.topic.title} ({self.date_studied})"


class PracticeProblem(models.Model):
    """Catalog of design prompts."""

    title = models.CharField(max_length=255)
    problem_type = models.CharField(max_length=32, choices=PracticeType.choices)
    difficulty = models.CharField(max_length=16, choices=DifficultyLevel.choices)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("title",)

    def __str__(self) -> str:
        return self.title


class PracticeLog(models.Model):
    """User attempt / write-up for a practice problem."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="practice_logs")
    problem = models.ForeignKey(PracticeProblem, on_delete=models.CASCADE, related_name="practice_logs")
    requirements_written = models.BooleanField(default=False)
    components = models.JSONField(default=list, blank=True)
    diagram_link = models.URLField(max_length=500, blank=True)
    solution_notes = models.TextField(blank=True)
    time_taken_minutes = models.PositiveIntegerField(null=True, blank=True)
    difficulty_rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    self_evaluation_score = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
    )
    improvements_needed = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"{self.user.email} — {self.problem.title}"


class KnowledgeBaseEntry(models.Model):
    """Personal system-design wiki entry."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="knowledge_entries")
    concept_name = models.CharField(max_length=255)
    definition = models.TextField()
    real_world_analogy = models.TextField(blank=True)
    when_to_use = models.TextField(blank=True)
    pros = models.TextField(blank=True)
    cons = models.TextField(blank=True)
    example_systems = models.TextField(blank=True)
    related_concepts = models.TextField(blank=True)
    diagram_url = models.URLField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("concept_name",)
        constraints = [
            models.UniqueConstraint(
                fields=("user", "concept_name"),
                name="tracker_kb_unique_user_concept",
            ),
        ]

    def __str__(self) -> str:
        return self.concept_name


class StudyPlanWeek(models.Model):
    """Weekly roadmap slice (ISO year + week number)."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="study_plan_weeks")
    year = models.PositiveIntegerField()
    week_number = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(53)],
    )
    topics_planned = models.TextField(blank=True)
    topics_completed = models.TextField(blank=True)
    completion_percent = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-year", "-week_number")
        constraints = [
            models.UniqueConstraint(
                fields=("user", "year", "week_number"),
                name="tracker_studyplan_unique_user_iso_week",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user.email} — {self.year}-W{self.week_number:02d}"
