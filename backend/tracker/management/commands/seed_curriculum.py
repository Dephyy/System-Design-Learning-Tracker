"""
DESTRUCTIVE: wipe tracker data and all users, then create one demo user with topics + knowledge only.

For normal use (keep your account and logs), run:
  python manage.py populate_curriculum --email you@example.com

Usage:
  python manage.py seed_curriculum
  python manage.py seed_curriculum --email you@example.com --password YourPass123!
"""

from __future__ import annotations

from django.contrib.admin.models import LogEntry
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from tracker.models import (
    KnowledgeBaseEntry,
    PracticeLog,
    PracticeProblem,
    StudyLog,
    StudyPlanWeek,
    Topic,
)
from tracker.seed_ops import populate_knowledge_for_user, populate_topics

User = get_user_model()


class Command(BaseCommand):
    help = "Wipe app data and users, then seed only catalog topics + knowledge base for a new demo user."

    def add_arguments(self, parser):
        parser.add_argument(
            "--email",
            default="demo@sdtracker.local",
            help="Seed user email (default: demo@sdtracker.local)",
        )
        parser.add_argument(
            "--password",
            default="LearningTracker2026!",
            help="Seed user password (default: LearningTracker2026!)",
        )
        parser.add_argument(
            "--name",
            default="Demo Learner",
            help="Display name for the seed user",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        email = options["email"]
        password = options["password"]
        name = options["name"]

        self.stdout.write(self.style.WARNING("Deleting tracker rows, admin logs, and ALL users…"))

        PracticeLog.objects.all().delete()
        StudyLog.objects.all().delete()
        KnowledgeBaseEntry.objects.all().delete()
        StudyPlanWeek.objects.all().delete()
        Topic.objects.all().delete()
        PracticeProblem.objects.all().delete()

        LogEntry.objects.all().delete()
        User.objects.all().delete()

        user = User.objects.create_user(email=email, password=password, name=name)
        self.stdout.write(self.style.SUCCESS(f"Created user {user.email}"))

        t_created, t_skipped = populate_topics()
        self.stdout.write(f"Topics: {t_created} created, {t_skipped} skipped (fresh DB).")

        k_created, k_updated = populate_knowledge_for_user(user)
        self.stdout.write(f"Knowledge base: {k_created} created, {k_updated} updated.")

        self.stdout.write(self.style.SUCCESS("Seed complete (topics + knowledge only; add your own logs & practice)."))
        self.stdout.write(
            f"  Topics in DB: {Topic.objects.count()} | KB entries: {KnowledgeBaseEntry.objects.count()}"
        )
        self.stdout.write(self.style.WARNING(f"Sign in with {email} / password from --password or default."))
