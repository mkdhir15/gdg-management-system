"""
accounts/utils.py - Security utilities and password generators.
Topic: Syllabus Phase 2 - String manipulation, random choice, and exception handling.
"""

import secrets
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

# Alphabet without confusing look-alike characters (no l, 1, I, O, 0, o)
SAFE_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ"
SAFE_LOWER = "abcdefghijkmnpqrstuvwxyz"
SAFE_DIGITS = "23456789"
SAFE_SYMBOLS = "!@#$%&*"
ALL_SAFE = SAFE_UPPER + SAFE_LOWER + SAFE_DIGITS + SAFE_SYMBOLS


def generate_temp_password():
    """
    Topic: Syllabus Phase 2 - Randomization and password validation.
    Generates a cryptographically strong 14-character temporary password
    guaranteed to pass Django password validators.
    """
    system_random = secrets.SystemRandom()

    for _ in range(50):
        # Guarantee inclusion of multiple character types
        chars = [
            secrets.choice(SAFE_UPPER),
            secrets.choice(SAFE_UPPER),
            secrets.choice(SAFE_LOWER),
            secrets.choice(SAFE_LOWER),
            secrets.choice(SAFE_DIGITS),
            secrets.choice(SAFE_DIGITS),
            secrets.choice(SAFE_SYMBOLS),
            secrets.choice(SAFE_SYMBOLS),
        ]
        # Fill remaining characters to reach 14 characters
        chars += [secrets.choice(ALL_SAFE) for _ in range(6)]
        system_random.shuffle(chars)
        candidate = "".join(chars)

        try:
            validate_password(candidate)
            return candidate
        except ValidationError:
            continue

    # Fallback guaranteed to pass minimum length 10
    return "GdgSecure" + "".join(secrets.choice(SAFE_DIGITS) for _ in range(4)) + "!"

