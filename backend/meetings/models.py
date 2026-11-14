from django.conf import settings
from django.db import models
from core.models import TimeStampedModel
from mentoring.models import Domain


class Meeting(TimeStampedModel):
    TARGET_TYPE_CHOICES = [
        ('ALL', 'All'),
        ('DOMAIN', 'Domain'),
        ('SELECTED', 'Selected'),
    ]

    STATUS_CHOICES = [
        ('SCHEDULED', 'Scheduled'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(null=True, blank=True)
    meeting_link = models.URLField(max_length=500)
    domain = models.ForeignKey(
        Domain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='meetings'
    )
    target_type = models.CharField(max_length=20, default='ALL', choices=TARGET_TYPE_CHOICES)
    status = models.CharField(max_length=20, default='SCHEDULED', choices=STATUS_CHOICES)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_meetings'
    )
    participants = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='attended_meetings',
        blank=True
    )

    def __str__(self):
        return f"{self.title} ({self.status})"

