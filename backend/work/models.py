from django.conf import settings
from django.db import models
from core.models import TimeStampedModel
from mentoring.models import Domain


class Task(TimeStampedModel):
    STATUS_CHOICES = [
        ('NOT_STARTED', 'Not Started'),
        ('IN_PROGRESS', 'In Progress'),
        ('DONE', 'Done'),
        ('APPROVED', 'Approved'),
    ]

    domain = models.ForeignKey(
        Domain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tasks'
    )
    mentee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='assigned_tasks',
        limit_choices_to={'role': 'MENTEE'}
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_tasks'
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    brief = models.TextField(blank=True, default='')
    tags = models.CharField(max_length=200, blank=True, default='')
    due_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, default='NOT_STARTED', choices=STATUS_CHOICES)

    def __str__(self):
        return f"{self.title} ({self.mentee})"


class Submission(TimeStampedModel):
    STATUS_CHOICES = [
        ('SUBMITTED', 'Submitted'),
        ('UNDER_REVIEW', 'Under Review'),
        ('APPROVED', 'Approved'),
        ('NEEDS_REVISION', 'Needs Revision'),
    ]

    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='submissions'
    )
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='submissions'
    )
    link = models.URLField(max_length=500)
    note = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, default='SUBMITTED', choices=STATUS_CHOICES)
    score = models.PositiveSmallIntegerField(null=True, blank=True)
    mentor_feedback = models.TextField(blank=True, default='')
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_submissions'
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Submission for {self.task.title} by {self.submitted_by}"


class Topic(TimeStampedModel):
    domain = models.ForeignKey(
        Domain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='topics'
    )
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='topics'
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    week_number = models.PositiveSmallIntegerField(default=1)
    resources = models.TextField(blank=True, default='')

    def __str__(self):
        return f"Week {self.week_number}: {self.title}"


class Project(TimeStampedModel):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
    ]

    domain = models.ForeignKey(
        Domain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='projects'
    )
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mentored_projects'
    )
    mentees = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='assigned_projects',
        blank=True
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    progress = models.PositiveSmallIntegerField(default=0)
    status = models.CharField(max_length=20, default='ACTIVE', choices=STATUS_CHOICES)
    tech_stack = models.CharField(max_length=300, blank=True, default='')
    repo_url = models.URLField(max_length=500, blank=True, default='')

    def __str__(self):
        return self.title

