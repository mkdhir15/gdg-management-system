from django.db.models import Q
from django.http import JsonResponse
from django.utils.dateparse import parse_datetime
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from core.helpers import (
    ApiError,
    handle_api_errors,
    read_json_body,
    display_name,
    paginate,
    check_http_url,
)
from mentoring.models import Domain, DomainMembership
from meetings.models import Meeting


STATUS_LABELS_MEETING = {
    'SCHEDULED': 'Scheduled',
    'COMPLETED': 'Completed',
    'CANCELLED': 'Cancelled',
}


def _meeting_payload(m, request_user):
    return {
        'id': m.id,
        'title': m.title,
        'description': m.description,
        'starts_at': m.starts_at.isoformat() if m.starts_at else None,
        'ends_at': m.ends_at.isoformat() if m.ends_at else None,
        'meetUrl': m.meeting_link,
        'meeting_link': m.meeting_link,
        'domain': {'id': m.domain.id, 'name': m.domain.name} if m.domain else None,
        'target_type': m.target_type,
        'status': m.status,
        'status_label': STATUS_LABELS_MEETING.get(m.status, m.status),
        'created_by': {
            'id': m.created_by.id,
            'name': display_name(m.created_by),
            'role': m.created_by.role,
        },
        'participants': [
            {'id': p.id, 'name': display_name(p)}
            for p in m.participants.all()
        ],
        'created_at': m.created_at.isoformat(),
    }


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def meetings_view(request):
    if request.method == 'GET':
        qs = Meeting.objects.select_related('domain', 'created_by').prefetch_related('participants').order_by('-starts_at')

        # Role-based visibility
        if request.user.role == 'MENTEE':
            user_domains = DomainMembership.objects.filter(user=request.user).values_list('domain_id', flat=True)
            qs = qs.filter(
                Q(target_type='ALL') |
                Q(domain_id__in=user_domains) |
                Q(participants=request.user)
            ).distinct()
        elif request.user.role == 'MENTOR':
            user_domains = DomainMembership.objects.filter(user=request.user).values_list('domain_id', flat=True)
            qs = qs.filter(
                Q(target_type='ALL') |
                Q(created_by=request.user) |
                Q(domain_id__in=user_domains) |
                Q(participants=request.user)
            ).distinct()

        status_param = request.GET.get('status')
        if status_param and status_param != 'All':
            qs = qs.filter(status=status_param.upper().replace(' ', '_'))

        domain_id = request.GET.get('domain_id')
        if domain_id:
            qs = qs.filter(domain_id=domain_id)

        items, meta = paginate(qs, request)
        data = [_meeting_payload(m, request.user) for m in items]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Create Meeting (ADMIN, LEAD, MENTOR)
    if request.user.role == 'MENTEE':
        raise ApiError('Mentees cannot schedule chapter meetings.', status=403)

    data = read_json_body(request)
    title = data.get('title', '').strip()
    starts_at_str = data.get('starts_at') or data.get('date')
    meet_url = data.get('meetUrl') or data.get('meeting_link')

    if not title or not starts_at_str or not meet_url:
        raise ApiError('title, starts_at, and meeting_link are required.', status=400)

    clean_url = check_http_url(meet_url)
    starts_at = parse_datetime(starts_at_str)
    if not starts_at:
        raise ApiError('Invalid starts_at datetime format (ISO 8601 required).', status=400)

    domain = None
    domain_id = data.get('domain_id')
    if domain_id:
        domain = Domain.objects.filter(id=domain_id).first()

    meeting = Meeting.objects.create(
        title=title,
        description=data.get('description', ''),
        starts_at=starts_at,
        meeting_link=clean_url,
        domain=domain,
        target_type=data.get('target_type', 'ALL'),
        status='SCHEDULED',
        created_by=request.user,
    )

    participant_ids = data.get('participant_ids', [])
    if isinstance(participant_ids, list) and participant_ids:
        users = User.objects.filter(id__in=participant_ids)
        meeting.participants.set(users)

    return JsonResponse(_meeting_payload(meeting, request.user), status=201)


@require_http_methods(['GET', 'PATCH', 'DELETE'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def meeting_detail_view(request, meeting_id):
    meeting = Meeting.objects.select_related('domain', 'created_by').prefetch_related('participants').filter(id=meeting_id).first()
    if not meeting:
        raise ApiError('Meeting not found.', status=404)

    if request.method == 'GET':
        return JsonResponse(_meeting_payload(meeting, request.user), status=200)

    # Modification checks
    can_modify = request.user.role in ('ADMIN', 'LEAD') or meeting.created_by == request.user
    if not can_modify:
        raise ApiError('Permission denied to modify this meeting.', status=403)

    if request.method == 'DELETE':
        meeting.delete()
        return JsonResponse({'message': 'Meeting deleted successfully.'}, status=200)

    # PATCH
    data = read_json_body(request)
    if 'title' in data:
        meeting.title = data['title'].strip()
    if 'description' in data:
        meeting.description = data['description']
    if 'meetUrl' in data or 'meeting_link' in data:
        meeting.meeting_link = check_http_url(data.get('meetUrl') or data.get('meeting_link'))
    if 'status' in data:
        status_input = data['status'].strip().upper().replace(' ', '_')
        if status_input in dict(Meeting.STATUS_CHOICES):
            meeting.status = status_input

    meeting.save()
    return JsonResponse(_meeting_payload(meeting, request.user), status=200)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR')
@handle_api_errors
def cancel_meeting_view(request, meeting_id):
    meeting = Meeting.objects.filter(id=meeting_id).first()
    if not meeting:
        raise ApiError('Meeting not found.', status=404)

    can_cancel = request.user.role in ('ADMIN', 'LEAD') or meeting.created_by == request.user
    if not can_cancel:
        raise ApiError('Permission denied to cancel this meeting.', status=403)

    meeting.status = 'CANCELLED'
    meeting.save(update_fields=['status', 'updated_at'])
    return JsonResponse({'message': 'Meeting cancelled successfully.', 'id': meeting.id}, status=200)

