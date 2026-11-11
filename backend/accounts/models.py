"""
accounts/models.py - Custom User model.
Topic: Syllabus Phase 3 - OOP: Inheritance and Composition.
Topic: Syllabus Phase 6 - Django Models and Relationships.
"""

from django.conf import settings
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """Custom user manager supporting email-based authentication."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email address is required.')
        email = self.normalize_email(email).lower()
        extra_fields.setdefault('username', email)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', User.Role.ADMIN)
        extra_fields.setdefault('must_change_password', False)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    """
    Topic: Syllabus Phase 3 - Custom User Model extending AbstractUser.
    Email acts as unique username. Supports 4 core chapter roles.
    """

    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Admin'
        LEAD = 'LEAD', 'Lead'
        MENTOR = 'MENTOR', 'Mentor'
        MENTEE = 'MENTEE', 'Mentee'

    # Authentication credentials
    email = models.EmailField(unique=True, verbose_name='Email address')
    username = models.CharField(max_length=150, blank=True, verbose_name='Username fallback')

    # Chapter specific fields
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.MENTEE,
        verbose_name='Chapter Role'
    )
    linkedin_url = models.URLField(max_length=300, blank=True, verbose_name='LinkedIn Profile')
    must_change_password = models.BooleanField(
        default=False,
        verbose_name='Must Change Password'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='created_accounts',
        verbose_name='Created By'
    )

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['id']

    def save(self, *args, **kwargs):
        """
        Step 1: Check if superuser, promote to ADMIN with must_change_password False.
        Step 2: Sync username to email.
        Step 3: Save model.
        """
        if self.is_superuser:
            self.role = self.Role.ADMIN
            self.must_change_password = False

        if self.email:
            self.email = self.email.strip().lower()
            self.username = self.email

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.email} ({self.role})"
