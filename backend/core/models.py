"""
core/models.py - Abstract base models for all apps.
Topic: Syllabus Phase 3 - OOP: Inheritance and Abstraction.
"""

from django.db import models


class TimeStampedModel(models.Model):
    """
    Topic: Syllabus Phase 3 - Abstract base class.
    Provides self-updating created_at and updated_at timestamp fields.
    """
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
