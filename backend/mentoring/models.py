from django.conf import settings
from django.db import models
from core.models import TimeStampedModel


class Domain(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True, default='')

    def __str__(self):
        return self.name


class DomainMembership(TimeStampedModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='domain_memberships'
    )
    domain = models.ForeignKey(
        Domain,
        on_delete=models.PROTECT,
        related_name='memberships'
    )
    role = models.CharField(max_length=20, blank=True)

    class Meta:
        unique_together = ('user', 'domain')

    def __str__(self):
        return f"{self.user} in {self.domain}"


class MentoringRelationship(TimeStampedModel):
    domain = models.ForeignKey(
        Domain,
        on_delete=models.PROTECT,
        related_name='pairings'
    )
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentee_relationships',
        limit_choices_to={'role': 'MENTOR'}
    )
    mentee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentor_relationships',
        limit_choices_to={'role': 'MENTEE'}
    )
    is_active = models.BooleanField(default=True)
    started_on = models.DateField(auto_now_add=True)
    ended_on = models.DateField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['mentee', 'domain'],
                condition=models.Q(is_active=True),
                name='one_active_mentor_per_mentee_per_domain'
            )
        ]

    def __str__(self):
        return f"{self.mentor} -> {self.mentee} ({self.domain})"

