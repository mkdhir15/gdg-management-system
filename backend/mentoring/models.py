from django.db import models
from django.conf import settings
from core.models import TimeStampedModel

# Create your models here.

class MentorshipMapping(TimeStampedModel):
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentee_mappings",
    )
    mentee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_mappings",
    )
    domain = models.CharField(max_length=80)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["mentor", "mentee", "domain"],
                name="unique_mentor_mentee_domain",
            )
        ]

    def __str__(self):
        return f"{self.mentor.email} -> {self.mentee.email} ({self.domain})"