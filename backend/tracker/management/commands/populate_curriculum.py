"""
Add curriculum topics (shared catalog) and knowledge-base articles for your account.

Does NOT delete study logs, practice data, or users.

Usage:
  python manage.py populate_curriculum
  python manage.py populate_curriculum --email you@example.com
"""

from __future__ import annotations

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from tracker.seed_ops import populate_knowledge_for_user, populate_topics, resolve_user


class Command(BaseCommand):
    help = "Populate shared topics and (optionally) your knowledge base without wiping data."

    def add_arguments(self, parser):
        parser.add_argument(
            "--email",
            default=None,
            help="Your account email — required to load knowledge base entries into your wiki.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        email = options.get("email")

        t_created, t_skipped = populate_topics()
        self.stdout.write(
            self.style.SUCCESS(
                f"Topics: {t_created} created, {t_skipped} already present (total {t_created + t_skipped})."
            )
        )

        if not email:
            self.stdout.write(
                self.style.WARNING(
                    "Knowledge base: skipped (pass --email your@account.com to copy curriculum wiki into your profile)."
                )
            )
            return

        try:
            user = resolve_user(email.strip())
        except ValueError as e:
            raise CommandError(str(e)) from e

        k_created, k_updated = populate_knowledge_for_user(user)
        self.stdout.write(
            self.style.SUCCESS(
                f"Knowledge base for {user.email}: {k_created} created, {k_updated} updated."
            )
        )
