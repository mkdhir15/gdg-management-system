"""
core/testing.py - Test fixtures and user creation helpers.
Topic: Syllabus Phase 2 - Functions with default and keyword arguments.
"""

from django.contrib.auth import get_user_model


def make_user(
    first_name='Test',
    last_name='User',
    role='MENTEE',
    email=None,
    password='TestPassword123!',
    must_change_password=False,
    is_staff=False,
    is_superuser=False,
    created_by=None,
):
    """
    Topic: Syllabus Phase 2 - Helper function with keyword arguments.
    Creates and returns a test user with neutral dummy values.
    """
    user_model = get_user_model()
    if not email:
        import uuid
        email = f"user_{uuid.uuid4().hex[:8]}@example.com"

    user = user_model(
        first_name=first_name,
        last_name=last_name,
        email=email.lower().strip(),
        username=email.lower().strip(),
        role=role,
        must_change_password=must_change_password,
        is_staff=is_staff,
        is_superuser=is_superuser,
        created_by=created_by,
    )
    user.set_password(password)
    user.save()
    return user


def login_user(client, user, password='TestPassword123!'):
    """
    Topic: Syllabus Phase 4 - HTTP session login helper for tests.
    """
    return client.login(username=user.email, password=password)

