from django.conf import settings
from django.db import models
from core.models import TimeStampedModel


class Event(TimeStampedModel):
    STATUS_CHOICES = [
        ('UPCOMING', 'Upcoming'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    event_type = models.CharField(max_length=50, default='Workshop')
    starts_at = models.DateTimeField()
    location = models.CharField(max_length=200, default='MMDU Campus')
    mode = models.CharField(max_length=50, default='In-Person')
    speaker = models.CharField(max_length=200, blank=True, default='')
    capacity = models.PositiveIntegerField(default=150)
    tags = models.CharField(max_length=200, blank=True, default='')
    status = models.CharField(max_length=20, default='UPCOMING', choices=STATUS_CHOICES)
    is_public = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_events'
    )

    def __str__(self):
        return f"{self.title} ({self.status})"


class EventRegistration(TimeStampedModel):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='event_registrations'
    )
    attended = models.BooleanField(default=False)

    class Meta:
        unique_together = ('event', 'user')

    def __str__(self):
        return f"{self.user} -> {self.event.title}"

