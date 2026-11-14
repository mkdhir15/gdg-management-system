"""
setup_e2e.py - Bootstraps the throwaway SQLite database for E2E testing.
Creates ONLY the accounts the API cannot create (one ADMIN, one LEAD).
All runtime credentials are stored in %TEMP% and NEVER printed or committed.
"""

import json
import os
import secrets
import sys
import tempfile
from pathlib import Path

# Ensure project root is on sys.path and settings_e2e is active
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings_e2e')

import django
django.setup()

from django.core.management import call_command
from accounts.models import User


def generate_secure_password():
    """Generates a random 16-character password meeting all validator requirements."""
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*"
    return "".join(secrets.choice(alphabet) for _ in range(16)) + "A1!"


def setup():
    print("[E2E SETUP] Migrating throwaway database...")
    call_command('migrate', interactive=False)

    print("[E2E SETUP] Bootstrapping ADMIN and LEAD accounts...")
    admin_pw = generate_secure_password()
    lead_pw = generate_secure_password()

    # Create or update ADMIN
    admin_user, _ = User.objects.get_or_create(
        email='admin.e2e@example.com',
        defaults={
            'username': 'admin.e2e@example.com',
            'first_name': 'E2EAdmin',
            'last_name': 'Tester',
            'role': User.Role.ADMIN,
            'is_staff': True,
            'is_superuser': True,
            'must_change_password': False,
        }
    )
    admin_user.set_password(admin_pw)
    admin_user.must_change_password = False
    admin_user.save()

    # Create or update LEAD
    lead_user, _ = User.objects.get_or_create(
        email='lead.e2e@example.com',
        defaults={
            'username': 'lead.e2e@example.com',
            'first_name': 'E2ELead',
            'last_name': 'Tester',
            'role': User.Role.LEAD,
            'is_staff': False,
            'is_superuser': False,
            'must_change_password': False,
        }
    )
    lead_user.set_password(lead_pw)
    lead_user.must_change_password = False
    lead_user.save()

    # Seed ~100 throwaway users for pagination and performance testing
    print("[E2E SETUP] Seeding 100 throwaway users for performance sanity check...")
    bulk_users = []
    dummy_pw = generate_secure_password()
    for i in range(1, 101):
        email = f"perf.mentee.{i:03d}@example.com"
        if not User.objects.filter(email=email).exists():
            u = User(
                email=email,
                username=email,
                first_name=f"PerfMentee{i}",
                last_name="Test",
                role=User.Role.MENTEE,
                must_change_password=False,
            )
            u.set_password(dummy_pw)
            bulk_users.append(u)

    if bulk_users:
        User.objects.bulk_create(bulk_users)
        print(f"[E2E SETUP] Created {len(bulk_users)} performance test users.")

    # Save credentials securely to a temporary file in %TEMP%
    creds_path = Path(tempfile.gettempdir()) / 'gdg_e2e_creds.json'
    creds = {
        'admin_email': 'admin.e2e@example.com',
        'admin_password': admin_pw,
        'lead_email': 'lead.e2e@example.com',
        'lead_password': lead_pw,
        'creds_file': str(creds_path),
    }

    with open(creds_path, 'w', encoding='utf-8') as f:
        json.dump(creds, f)

    print(f"[E2E SETUP] Setup completed successfully. Credentials written to temporary location.")
    return creds_path


if __name__ == '__main__':
    setup()

