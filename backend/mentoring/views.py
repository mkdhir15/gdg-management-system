from django.db.models import Count, Q
from django.http import JsonResponse
from django.utils import timezone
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
from mentoring.models import Domain, DomainMembership, MentoringRelationship


def _user_summary(user, request_user):
    can_see_email = request_user.is_authenticated and request_user.role in ('ADMIN', 'LEAD')
    payload = {
        'id': user.id,
        'name': display_name(user),
        'role': user.role,
    }
    if can_see_email:
        payload['email'] = user.email
    return payload


@require_http_methods(['GET'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def domains_list_view(request):
    domains = Domain.objects.all().order_by('name')
    data = [
        {
            'id': d.id,
            'name': d.name,
            'slug': d.slug,
            'description': d.description,
        }
        for d in domains
    ]
    return JsonResponse({'results': data, 'count': len(data)}, status=200)


@require_http_methods(['GET'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def mentors_list_view(request):
    domain_slug = request.GET.get('domain')
    qs = User.objects.filter(role='MENTOR', is_active=True).order_by('first_name', 'last_name')

    if domain_slug:
        qs = qs.filter(domain_memberships__domain__slug=domain_slug)

    # Annotate active mentee count
    qs = qs.annotate(
        active_mentees_count=Count(
            'mentee_relationships',
            filter=Q(mentee_relationships__is_active=True)
        )
    )

    items, meta = paginate(qs, request)
    data = []
    for mentor in items:
        membership = mentor.domain_memberships.select_related('domain').first()
        mentor_data = _user_summary(mentor, request.user)
        mentor_data.update({
            'domain': membership.domain.name if membership else None,
            'domain_slug': membership.domain.slug if membership else None,
            'active_mentees_count': mentor.active_mentees_count,
        })
        data.append(mentor_data)

    return JsonResponse({'results': data, **meta}, status=200)


@require_http_methods(['GET'])
@role_required('ADMIN', 'LEAD', 'MENTOR')
@handle_api_errors
def mentees_list_view(request):
    # IDOR / Role-scoping:
    # Admin & Lead see all mentees. Mentor sees only their assigned mentees.
    qs = User.objects.filter(role='MENTEE', is_active=True).order_by('first_name', 'last_name')

    if request.user.role == 'MENTOR':
        qs = qs.filter(
            mentor_relationships__mentor=request.user,
            mentor_relationships__is_active=True
        )

    domain_slug = request.GET.get('domain')
    if domain_slug:
        qs = qs.filter(domain_memberships__domain__slug=domain_slug)

    items, meta = paginate(qs, request)
    data = []
    for mentee in items:
        active_pairing = mentee.mentor_relationships.filter(is_active=True).select_related('mentor', 'domain').first()
        mentee_data = _user_summary(mentee, request.user)
        mentee_data.update({
            'domain': active_pairing.domain.name if active_pairing else None,
            'mentor': _user_summary(active_pairing.mentor, request.user) if active_pairing else None,
        })
        data.append(mentee_data)

    return JsonResponse({'results': data, **meta}, status=200)


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def pairings_view(request):
    if request.method == 'GET':
        qs = MentoringRelationship.objects.select_related('mentor', 'mentee', 'domain').order_by('-started_on')
        if request.user.role == 'MENTOR':
            qs = qs.filter(mentor=request.user)
        elif request.user.role == 'MENTEE':
            qs = qs.filter(mentee=request.user)

        active_only = request.GET.get('active')
        if active_only in ('true', '1'):
            qs = qs.filter(is_active=True)

        items, meta = paginate(qs, request)
        data = [
            {
                'id': p.id,
                'domain': {'id': p.domain.id, 'name': p.domain.name, 'slug': p.domain.slug},
                'mentor': _user_summary(p.mentor, request.user),
                'mentee': _user_summary(p.mentee, request.user),
                'is_active': p.is_active,
                'started_on': p.started_on.isoformat() if p.started_on else None,
                'ended_on': p.ended_on.isoformat() if p.ended_on else None,
            }
            for p in items
        ]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - create pairing (Admin & Lead only)
    if request.user.role not in ('ADMIN', 'LEAD'):
        raise ApiError('Only Admins and Leads can create mentorship pairings.', status=403)

    data = read_json_body(request)
    mentor_id = data.get('mentor_id')
    mentee_id = data.get('mentee_id')
    domain_id = data.get('domain_id')

    if not mentor_id or not mentee_id or not domain_id:
        raise ApiError('mentor_id, mentee_id, and domain_id are required.', status=400)

    mentor = User.objects.filter(id=mentor_id, role='MENTOR', is_active=True).first()
    if not mentor:
        raise ApiError('Valid active mentor is required.', status=400)

    mentee = User.objects.filter(id=mentee_id, role='MENTEE', is_active=True).first()
    if not mentee:
        raise ApiError('Valid active mentee is required.', status=400)

    domain = Domain.objects.filter(id=domain_id).first()
    if not domain:
        raise ApiError('Valid domain is required.', status=400)

    # Ensure no active pairing exists for this mentee in this domain
    if MentoringRelationship.objects.filter(mentee=mentee, domain=domain, is_active=True).exists():
        raise ApiError('An active mentoring relationship already exists for this mentee in this domain.', status=400)

    pairing = MentoringRelationship.objects.create(
        mentor=mentor,
        mentee=mentee,
        domain=domain,
        is_active=True
    )

    return JsonResponse({
        'id': pairing.id,
        'domain': {'id': domain.id, 'name': domain.name},
        'mentor': _user_summary(mentor, request.user),
        'mentee': _user_summary(mentee, request.user),
        'is_active': pairing.is_active,
        'started_on': pairing.started_on.isoformat(),
    }, status=201)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD')
@handle_api_errors
def end_pairing_view(request, pairing_id):
    pairing = MentoringRelationship.objects.filter(id=pairing_id).first()
    if not pairing:
        raise ApiError('Pairing not found.', status=404)

    if not pairing.is_active:
        return JsonResponse({'message': 'Pairing is already inactive.', 'id': pairing.id}, status=200)

    pairing.is_active = False
    pairing.ended_on = timezone.now().date()
    pairing.save(update_fields=['is_active', 'ended_on', 'updated_at'])

    return JsonResponse({'message': 'Pairing ended successfully.', 'id': pairing.id}, status=200)

