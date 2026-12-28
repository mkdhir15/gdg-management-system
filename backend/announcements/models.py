from django.db import models
from django.conf import settings
from core.models import TimeStampedModel

# Create your models here.

class Announcement(TimeStampedModel):
    class Audience(models.TextChoices):
        ALL = "ALL", "All Members"
        LEADS = "LEADS", "Leads & Admins"
        MENTORS = "MENTORS", "Mentors"
        MENTEES = "MENTEES", "Mentees"

    title = models.CharField(max_length=160)
    body = models.TextField()
    audience = models.CharField(
        max_length=16,
        choices=Audience.choices,
        default=Audience.ALL,
    )
    is_pinned = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="announcements",
    )

    class Meta:
        ordering = ["-is_pinned", "-created_at"]

    def __str__(self):
        return f"[{self.audience}] {self.title}"