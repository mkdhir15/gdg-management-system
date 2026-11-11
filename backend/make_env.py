"""
make_env.py - Environment generator script.
Topic: Syllabus Phase 2 - File handling and modules.

Generates backend/.env with a secure random secret key if it does not already exist.
Never overwrites an existing .env file.
"""

from pathlib import Path
import secrets


def generate_secret_key():
    """Generates a secure 50-character Django secret key."""
    chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*(-_=+)"
    return "".join(secrets.choice(chars) for _ in range(50))


def create_env_file_if_missing():
    """Creates backend/.env only if it does not exist."""
    base_dir = Path(__file__).resolve().parent
    env_path = base_dir / ".env"

    if env_path.exists():
        print(".env already exists. Preserving existing environment.")
        return False

    secret_key = generate_secret_key()
    content = f"""# Django Environment Configuration
DJANGO_SECRET_KEY={secret_key}
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CSRF_TRUSTED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000

# Database Configuration (Leave DB_NAME empty for SQLite)
# DB_NAME=
# DB_USER=
# DB_PASSWORD=
# DB_HOST=localhost
# DB_PORT=5432
"""
    with open(env_path, "w", encoding="utf-8") as f:
        f.write(content)

    print("Created backend/.env with a freshly generated secret key.")
    return True


if __name__ == "__main__":
    create_env_file_if_missing()

