"""
settings_e2e.py - Isolated throwaway settings for end-to-end testing.
Forces SQLite database at backend/e2e/e2e.sqlite3, disables SSL redirect and secure cookies for local HTTP testing.
"""

from pathlib import Path
from config.settings import *  # noqa: F403

E2E_DIR = BASE_DIR / 'e2e'
E2E_DIR.mkdir(parents=True, exist_ok=True)

# FORCE throwaway database - isolated from production and local developer databases
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': E2E_DIR / 'e2e.sqlite3',
    }
}

# Local HTTP test overrides
DEBUG = True
SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
SECURE_HSTS_SECONDS = 0
SECURE_HSTS_INCLUDE_SUBDOMAINS = False
SECURE_HSTS_PRELOAD = False

# Fast password hashing for E2E testing
PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.MD5PasswordHasher',
]

ALLOWED_HOSTS = ['*']
CSRF_TRUSTED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:8000',
    'http://127.0.0.1:8000',
]

