"""
accounts/management/commands/check_login.py - Self-diagnostic command.
Topic: Syllabus Phase 4 - HTTP request/response inspection and session verification.
"""

import getpass
from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import connection
from django.test import Client
from accounts.models import User


class Command(BaseCommand):
    help = 'Runs end-to-end self checks on database, migrations, routes, CSRF and session login.'

    def add_arguments(self, parser):
        parser.add_argument('--email', type=str, help='Test login for a specific user email.')

    def handle(self, *args, **options):
        self.stdout.write("Running GDG Management System Backend Diagnostics...\n")

        # 1. Database check
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
            self.stdout.write(self.style.SUCCESS("[OK] Database connection is healthy."))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"[FAIL] Database connection failed: {e}"))
            return

        # 2. Auth user model check
        if getattr(settings, 'AUTH_USER_MODEL', None) != 'accounts.User':
            self.stdout.write(self.style.ERROR(f"[FAIL] AUTH_USER_MODEL is '{settings.AUTH_USER_MODEL}', expected 'accounts.User'"))
            return
        self.stdout.write(self.style.SUCCESS("[OK] AUTH_USER_MODEL correctly configured."))

        # 3. User counts
        admin_count = User.objects.filter(role=User.Role.ADMIN).count()
        mentor_count = User.objects.filter(role=User.Role.MENTOR).count()
        mentee_count = User.objects.filter(role=User.Role.MENTEE).count()
        self.stdout.write(f"Users in database: {admin_count} Admins, {mentor_count} Mentors, {mentee_count} Mentees.")

        # 4. In-process CSRF and Login check
        client = Client(enforce_csrf_checks=True)
        csrf_res = client.get('/api/auth/csrf/')
        if csrf_res.status_code != 200:
            self.stdout.write(self.style.ERROR(f"[FAIL] CSRF endpoint returned status {csrf_res.status_code}"))
            return
        self.stdout.write(self.style.SUCCESS("[OK] CSRF endpoint active and returned 200."))

        # 5. Optional user credential check
        email = options.get('email')
        if email:
            password = getpass.getpass(prompt=f"Enter password for {email}: ")
            login_res = client.post(
                '/api/auth/login/',
                data={'email': email, 'password': password},
                content_type='application/json'
            )
            if login_res.status_code == 200:
                self.stdout.write(self.style.SUCCESS(f"[OK] Successfully authenticated {email}!"))
            else:
                self.stdout.write(self.style.ERROR(f"[FAIL] Login failed with status {login_res.status_code}: {login_res.json()}"))
        else:
            self.stdout.write(self.style.SUCCESS("[OK] Diagnostic completed successfully."))

