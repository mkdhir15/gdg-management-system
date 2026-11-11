"""
accounts/management/commands/seed_members.py - Seeds members from members.csv.
Topic: Syllabus Phase 2 - File handling (CSV) and Exception handling.
"""

import csv
from pathlib import Path
from django.conf import settings
from django.core.management.base import BaseCommand
from accounts.models import User
from accounts.utils import generate_temp_password


class Command(BaseCommand):
    help = 'Seeds initial chapter members from backend/members.csv'

    def handle(self, *args, **options):
        csv_path = Path(settings.BASE_DIR) / 'members.csv'

        if not csv_path.exists():
            self.stdout.write(self.style.WARNING(
                f"members.csv not found at {csv_path}. Please copy members.example.csv to members.csv and set real emails."
            ))
            return

        created_count = 0
        skipped_count = 0

        with open(csv_path, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                first_name = row.get('first_name', '').strip()
                email = row.get('email', '').strip().lower()
                role = row.get('role', '').strip().upper()

                if not email or email.endswith('.invalid'):
                    self.stdout.write(f"Skipping dummy / placeholder entry: {first_name} ({email})")
                    skipped_count += 1
                    continue

                if User.objects.filter(email__iexact=email).exists():
                    self.stdout.write(f"User already exists, skipping: {email}")
                    skipped_count += 1
                    continue

                if role not in User.Role.values:
                    self.stdout.write(self.style.ERROR(f"Invalid role '{role}' for {email}, skipping."))
                    skipped_count += 1
                    continue

                temp_pw = generate_temp_password()
                user = User(
                    first_name=first_name,
                    email=email,
                    username=email,
                    role=role,
                    must_change_password=True,
                )
                user.set_password(temp_pw)
                user.save()

                self.stdout.write(self.style.SUCCESS(
                    f"Created {role}: {first_name} <{email}> | Temp password: {temp_pw}"
                ))
                created_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Seeding completed. Created: {created_count}, Skipped: {skipped_count}"
        ))

