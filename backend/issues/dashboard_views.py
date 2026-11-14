from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from core.helpers import handle_api_errors
from mentoring.models import Domain, MentoringRelationship
from work.models import Task, Submission, Project
from events.models import Event
from meetings.models import Meeting
from announcements.models import Announcement


@require_http_methods(['GET'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def dashboard_stats_view(request):
    total_users = User.objects.filter(is_active=True).count()
    mentor_count = User.objects.filter(role='MENTOR', is_active=True).count()
    mentee_count = User.objects.filter(role='MENTEE', is_active=True).count()
    lead_count = User.objects.filter(role='LEAD', is_active=True).count()

    active_domains_count = Domain.objects.count()
    active_projects_count = Project.objects.filter(status='ACTIVE').count()
    total_tasks_count = Task.objects.count()
    pending_reviews_count = Submission.objects.filter(status__in=('SUBMITTED', 'UNDER_REVIEW')).count()
    upcoming_events_count = Event.objects.filter(status='UPCOMING').count()
    announcements_count = Announcement.objects.count()
    meetings_count = Meeting.objects.filter(status='SCHEDULED').count()

    domains_data = list(Domain.objects.values('id', 'name', 'slug'))

    # Role specific numbers
    role_specific = {
        'mentorCount': mentor_count,
        'menteeCount': mentee_count,
        'activeProjects': active_projects_count,
        'pendingReviews': pending_reviews_count,
    }

    if request.user.role == 'MENTEE':
        role_specific.update({
            'myTasksCount': Task.objects.filter(mentee=request.user).count(),
            'myCompletedTasks': Task.objects.filter(mentee=request.user, status__in=('DONE', 'APPROVED')).count(),
            'mySubmissionsCount': Submission.objects.filter(submitted_by=request.user).count(),
        })
    elif request.user.role == 'MENTOR':
        mentee_ids = MentoringRelationship.objects.filter(
            mentor=request.user, is_active=True
        ).values_list('mentee_id', flat=True)
        role_specific.update({
            'myMenteesCount': len(mentee_ids),
            'myPendingReviews': Submission.objects.filter(
                submitted_by_id__in=mentee_ids,
                status__in=('SUBMITTED', 'UNDER_REVIEW')
            ).count(),
        })

    return JsonResponse({
        'totalMembers': total_users,
        'mentorsCount': mentor_count,
        'menteesCount': mentee_count,
        'leadsCount': lead_count,
        'activeDomains': active_domains_count,
        'activeProjects': active_projects_count,
        'totalTasks': total_tasks_count,
        'pendingReviews': pending_reviews_count,
        'upcomingEvents': upcoming_events_count,
        'scheduledMeetings': meetings_count,
        'announcementsCount': announcements_count,
        'domains': domains_data,
        'roleSpecific': role_specific,
    }, status=200)

