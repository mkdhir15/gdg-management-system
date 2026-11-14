from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from accounts.permissions import role_required
from core.helpers import (
    ApiError,
    handle_api_errors,
    read_json_body,
    display_name,
    paginate,
)
from announcements.models import Announcement


def _announcement_payload(a, request_user):
    return {
        'id': a.id,
        'title': a.title,
        'content': a.content,
        'category': a.category,
        'priority': a.priority,
        'badge': a.badge or ('Important' if a.priority in ('Important', 'Urgent') else 'General'),
        'author': display_name(a.created_by),
        'role': 'GDG Admin' if a.created_by.role == 'ADMIN' else 'GDG Lead',
        'date': a.created_at.date().isoformat(),
        'pinned': a.pinned,
        'audience': a.audience,
        'created_at': a.created_at.isoformat(),
    }


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def announcements_view(request):
    if request.method == 'GET':
        qs = Announcement.objects.select_related('created_by').order_by('-pinned', '-created_at')

        # Audience-based scoping
        if request.user.role == 'MENTEE':
            qs = qs.filter(Q(audience='ALL') | Q(audience='MENTEES'))
        elif request.user.role == 'MENTOR':
            qs = qs.filter(Q(audience='ALL') | Q(audience='MENTORS'))

        category = request.GET.get('category')
        if category and category != 'All':
            qs = qs.filter(category=category)

        items, meta = paginate(qs, request)
        data = [_announcement_payload(a, request.user) for a in items]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Create announcement (ADMIN, LEAD only)
    if request.user.role not in ('ADMIN', 'LEAD'):
        raise ApiError('Only Admins and Leads have permission to publish notices.', status=403)

    data = read_json_body(request)
    title = data.get('title', '').strip()
    content = data.get('content', '').strip()

    if not title or not content:
        raise ApiError('Announcement title and content are required.', status=400)

    priority = data.get('priority', 'Normal')
    if priority not in ('Normal', 'Important', 'Urgent'):
        priority = 'Normal'

    audience = data.get('audience', 'ALL').upper()
    if 'MENTOR' in audience:
        audience = 'MENTORS'
    elif 'MENTEE' in audience:
        audience = 'MENTEES'
    else:
        audience = 'ALL'

    badge = data.get('badge') or ('Important' if priority in ('Important', 'Urgent') else 'General')

    announcement = Announcement.objects.create(
        title=title,
        content=content,
        category=data.get('category', 'General Notice'),
        priority=priority,
        badge=badge,
        pinned=bool(data.get('pinned', False)),
        audience=audience,
        created_by=request.user,
    )

    return JsonResponse(_announcement_payload(announcement, request.user), status=201)


@require_http_methods(['GET', 'PATCH', 'DELETE'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def announcement_detail_view(request, announcement_id):
    announcement = Announcement.objects.select_related('created_by').filter(id=announcement_id).first()
    if not announcement:
        raise ApiError('Announcement not found.', status=404)

    # Audience check for read
    if request.user.role == 'MENTEE' and announcement.audience == 'MENTORS':
        raise ApiError('Announcement not found.', status=404)
    if request.user.role == 'MENTOR' and announcement.audience == 'MENTEES':
        raise ApiError('Announcement not found.', status=404)

    if request.method == 'GET':
        return JsonResponse(_announcement_payload(announcement, request.user), status=200)

    # Modification rights: Admin and Lead only
    if request.user.role not in ('ADMIN', 'LEAD'):
        raise ApiError('Only Admins and Leads have permission to edit broadcast notices.', status=403)

    if request.method == 'DELETE':
        announcement.delete()
        return JsonResponse({'message': 'Announcement deleted successfully.'}, status=200)

    # PATCH
    data = read_json_body(request)
    if 'title' in data:
        announcement.title = data['title'].strip()
    if 'content' in data:
        announcement.content = data['content'].strip()
    if 'category' in data:
        announcement.category = data['category']
    if 'priority' in data:
        announcement.priority = data['priority']
    if 'pinned' in data:
        announcement.pinned = bool(data['pinned'])
    if 'audience' in data:
        announcement.audience = data['audience']

    announcement.save()
    return JsonResponse(_announcement_payload(announcement, request.user), status=200)

