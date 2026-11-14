from django.db.models import Count
from django.http import JsonResponse
from django.utils.dateparse import parse_datetime
from django.views.decorators.http import require_http_methods

from accounts.permissions import role_required
from core.helpers import (
    ApiError,
    handle_api_errors,
    read_json_body,
    display_name,
    paginate,
)
from events.models import Event, EventRegistration


def _event_payload(event, request_user):
    is_registered = False
    if request_user.is_authenticated:
        is_registered = event.registrations.filter(user=request_user).exists()

    rsvp_count = getattr(event, 'rsvp_count', None)
    if rsvp_count is None:
        rsvp_count = event.registrations.count()

    date_str = event.starts_at.date().isoformat() if event.starts_at else ''
    time_str = event.starts_at.strftime('%H:%M') if event.starts_at else ''

    return {
        'id': event.id,
        'title': event.title,
        'description': event.description,
        'type': event.event_type,
        'starts_at': event.starts_at.isoformat() if event.starts_at else None,
        'date': date_str,
        'time': time_str,
        'location': event.location,
        'mode': event.mode,
        'speaker': event.speaker,
        'capacity': event.capacity,
        'rsvpCount': rsvp_count,
        'status': dict(Event.STATUS_CHOICES).get(event.status, event.status),
        'statusCode': event.status,
        'tags': [t.strip() for t in event.tags.split(',') if t.strip()] if event.tags else [],
        'is_registered': is_registered,
        'created_by': {
            'id': event.created_by.id,
            'name': display_name(event.created_by),
            'role': event.created_by.role,
        },
        'created_at': event.created_at.isoformat(),
    }


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def events_view(request):
    if request.method == 'GET':
        qs = Event.objects.select_related('created_by').annotate(
            rsvp_count=Count('registrations')
        ).order_by('-starts_at')

        status_param = request.GET.get('status')
        if status_param and status_param != 'All':
            qs = qs.filter(status=status_param.upper())

        items, meta = paginate(qs, request)
        data = [_event_payload(e, request.user) for e in items]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Create Event (ADMIN and LEAD only)
    if request.user.role not in ('ADMIN', 'LEAD'):
        raise ApiError('Only Admins and Leads have permission to create chapter events.', status=403)

    data = read_json_body(request)
    title = data.get('title', '').strip()
    starts_at_str = data.get('starts_at') or data.get('date')

    if not title or not starts_at_str:
        raise ApiError('Event title and starts_at are required.', status=400)

    starts_at = parse_datetime(starts_at_str)
    if not starts_at:
        # Try date format YYYY-MM-DD
        from datetime import datetime
        try:
            time_part = data.get('time', '14:00')
            starts_at = datetime.fromisoformat(f"{starts_at_str}T{time_part}:00")
        except Exception:
            raise ApiError('Invalid event date format.', status=400)

    event = Event.objects.create(
        title=title,
        description=data.get('description', ''),
        event_type=data.get('type') or data.get('event_type') or 'Workshop',
        starts_at=starts_at,
        location=data.get('location', 'MMDU Campus'),
        mode=data.get('mode', 'In-Person'),
        speaker=data.get('speaker', 'Chapter Lead / Mentors'),
        capacity=int(data.get('capacity', 150)),
        tags=','.join(data.get('tags', [])) if isinstance(data.get('tags'), list) else data.get('tags', ''),
        status='UPCOMING',
        created_by=request.user,
    )

    return JsonResponse(_event_payload(event, request.user), status=201)


@require_http_methods(['GET', 'PATCH', 'DELETE'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def event_detail_view(request, event_id):
    event = Event.objects.select_related('created_by').filter(id=event_id).first()
    if not event:
        raise ApiError('Event not found.', status=404)

    if request.method == 'GET':
        return JsonResponse(_event_payload(event, request.user), status=200)

    # Modification rights: Admin and Lead only
    if request.user.role not in ('ADMIN', 'LEAD'):
        raise ApiError('Only Admins and Leads can modify chapter events.', status=403)

    if request.method == 'DELETE':
        event.delete()
        return JsonResponse({'message': 'Event deleted successfully.'}, status=200)

    # PATCH
    data = read_json_body(request)
    if 'title' in data:
        event.title = data['title'].strip()
    if 'description' in data:
        event.description = data['description']
    if 'location' in data:
        event.location = data['location']
    if 'mode' in data:
        event.mode = data['mode']
    if 'speaker' in data:
        event.speaker = data['speaker']
    if 'capacity' in data:
        event.capacity = int(data['capacity'])
    if 'status' in data:
        s = data['status'].upper()
        if s in dict(Event.STATUS_CHOICES):
            event.status = s

    event.save()
    return JsonResponse(_event_payload(event, request.user), status=200)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def event_rsvp_view(request, event_id):
    event = Event.objects.filter(id=event_id).first()
    if not event:
        raise ApiError('Event not found.', status=404)

    reg = EventRegistration.objects.filter(event=event, user=request.user).first()
    if reg:
        # Toggle: unregister
        reg.delete()
        registered = False
        message = 'Registration cancelled.'
    else:
        # Register
        if event.registrations.count() >= event.capacity:
            raise ApiError('Event has reached full capacity.', status=400)
        EventRegistration.objects.create(event=event, user=request.user)
        registered = True
        message = 'Registered successfully!'

    return JsonResponse({
        'message': message,
        'is_registered': registered,
        'rsvpCount': event.registrations.count(),
    }, status=200)

