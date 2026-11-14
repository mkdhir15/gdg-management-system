from django.conf import settings
from django.db import models
from core.models import TimeStampedModel
from mentoring.models import Domain


class MentorComplaint(TimeStampedModel):
    PRIORITY_CHOICES = [
        ('Low', 'Low'),
        ('Medium', 'Medium'),
        ('High', 'High'),
        ('Critical', 'Critical'),
    ]

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RESOLVED', 'Resolved'),
    ]

    subject = models.CharField(max_length=200)
    description = models.TextField()
    about_mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='received_complaints',
        limit_choices_to={'role': 'MENTOR'}
    )
    domain = models.ForeignKey(
        Domain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='complaints'
    )
    priority = models.CharField(max_length=20, default='Medium', choices=PRIORITY_CHOICES)
    status = models.CharField(max_length=20, default='PENDING', choices=STATUS_CHOICES)
    resolution_notes = models.TextField(blank=True, default='')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='filed_complaints'
    )

    def __str__(self):
        return f"Complaint: {self.subject} ({self.status})"


class MenteeIssue(TimeStampedModel):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RESOLVED', 'Resolved'),
    ]

    subject = models.CharField(max_length=200)
    description = models.TextField()
    domain = models.ForeignKey(
        Domain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mentee_issues'
    )
    priority = models.CharField(max_length=20, default='Medium')
    status = models.CharField(max_length=20, default='PENDING', choices=STATUS_CHOICES)
    resolution_notes = models.TextField(blank=True, default='')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='filed_issues'
    )

    def __str__(self):
        return f"Issue: {self.subject} ({self.status})"

