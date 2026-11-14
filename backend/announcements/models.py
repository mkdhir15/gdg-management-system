from django.conf import settings
from django.db import models
from core.models import TimeStampedModel


class Announcement(TimeStampedModel):
    PRIORITY_CHOICES = [
        ('Normal', 'Normal'),
        ('Important', 'Important'),
        ('Urgent', 'Urgent'),
    ]

    AUDIENCE_CHOICES = [
        ('ALL', 'All Members'),
        ('MENTORS', 'Mentors Only'),
        ('MENTEES', 'Mentees Only'),
    ]

    title = models.CharField(max_length=200)
    content = models.TextField()
    category = models.CharField(max_length=50, default='General Notice')
    priority = models.CharField(max_length=20, default='Normal', choices=PRIORITY_CHOICES)
    badge = models.CharField(max_length=50, blank=True, default='General')
    pinned = models.BooleanField(default=False)
    audience = models.CharField(max_length=50, default='ALL', choices=AUDIENCE_CHOICES)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_announcements'
    )

    def __str__(self):
        return self.title

