from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from core.helpers import (
    ApiError,
    handle_api_errors,
    read_json_body,
    display_name,
    paginate,
)
from mentoring.models import Domain
from issues.models import MentorComplaint, MenteeIssue


def _complaint_payload(c, request_user):
    return {
        'id': c.id,
        'subject': c.subject,
        'description': c.description,
        'priority': c.priority,
        'status': dict(MentorComplaint.STATUS_CHOICES).get(c.status, c.status),
        'statusCode': c.status,
        'resolutionNotes': c.resolution_notes,
        'domain': {'id': c.domain.id, 'name': c.domain.name} if c.domain else None,
        'about_mentor': {
            'id': c.about_mentor.id,
            'name': display_name(c.about_mentor),
        } if c.about_mentor else None,
        'submittedBy': display_name(c.created_by),
        'created_by': {
            'id': c.created_by.id,
            'name': display_name(c.created_by),
            'role': c.created_by.role,
        },
        'date': c.created_at.date().isoformat(),
        'created_at': c.created_at.isoformat(),
    }


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def complaints_view(request):
    if request.method == 'GET':
        qs = MentorComplaint.objects.select_related('domain', 'about_mentor', 'created_by').order_by('-created_at')

        # STRICT IDOR PROTECTION:
        # Only ADMIN and LEAD can review all complaints across the chapter.
        # Mentors and Mentees can ONLY see complaints filed by themselves.
        if request.user.role not in ('ADMIN', 'LEAD'):
            qs = qs.filter(created_by=request.user)

        status_param = request.GET.get('status')
        if status_param and status_param != 'All':
            qs = qs.filter(status=status_param.upper())

        items, meta = paginate(qs, request)
        data = [_complaint_payload(c, request.user) for c in items]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Submit Complaint
    data = read_json_body(request)
    subject = data.get('subject', '').strip()
    description = data.get('description', '').strip()

    if not subject or not description:
        raise ApiError('Subject and description are required.', status=400)

    about_mentor = None
    about_mentor_id = data.get('about_mentor_id') or data.get('targetMentorId')
    if about_mentor_id:
        about_mentor = User.objects.filter(id=about_mentor_id, role='MENTOR').first()

    domain = None
    domain_id = data.get('domain_id')
    if domain_id:
        domain = Domain.objects.filter(id=domain_id).first()

    complaint = MentorComplaint.objects.create(
        subject=subject,
        description=description,
        about_mentor=about_mentor,
        domain=domain,
        priority=data.get('priority', 'Medium'),
        status='PENDING',
        created_by=request.user,
    )

    return JsonResponse(_complaint_payload(complaint, request.user), status=201)


@require_http_methods(['GET'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def complaint_detail_view(request, complaint_id):
    complaint = MentorComplaint.objects.select_related('domain', 'about_mentor', 'created_by').filter(id=complaint_id).first()
    if not complaint:
        raise ApiError('Complaint not found.', status=404)

    # IDOR check
    if request.user.role not in ('ADMIN', 'LEAD') and complaint.created_by != request.user:
        raise ApiError('Complaint not found.', status=404)

    return JsonResponse(_complaint_payload(complaint, request.user), status=200)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD')
@handle_api_errors
def resolve_complaint_view(request, complaint_id):
    complaint = MentorComplaint.objects.filter(id=complaint_id).first()
    if not complaint:
        raise ApiError('Complaint not found.', status=404)

    data = read_json_body(request)
    notes = data.get('notes') or data.get('resolutionNotes', '')

    complaint.status = 'RESOLVED'
    complaint.resolution_notes = notes
    complaint.save(update_fields=['status', 'resolution_notes', 'updated_at'])

    return JsonResponse({
        'message': 'Complaint resolved successfully.',
        'complaint': _complaint_payload(complaint, request.user)
    }, status=200)

