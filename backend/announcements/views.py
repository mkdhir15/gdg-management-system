from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from core.utils import json_error, parse_json_body
from .models import Announcement

# Create your views here.

def _serialize_announcement(item):
    return {
        "id": item.id,
        "title": item.title,
        "body": item.body,
        "audience": item.audience,
        "is_pinned": item.is_pinned,
        "created_by": item.created_by.email if item.created_by else None,
        "created_at": item.created_at.isoformat(),
    }


@require_http_methods(["GET", "POST"])
@role_required()
def announcements_view(request):
    user = request.user

    if request.method == "GET":
        qs = Announcement.objects.select_related("created_by")
        if user.role in (User.Role.ADMIN, User.Role.LEAD):
            pass
        elif user.role == User.Role.MENTOR:
            qs = qs.filter(audience__in=[Announcement.Audience.ALL, Announcement.Audience.MENTORS])
        else:
            qs = qs.filter(audience__in=[Announcement.Audience.ALL, Announcement.Audience.MENTEES])

        return JsonResponse({"announcements": [_serialize_announcement(a) for a in qs]})

    if user.role not in (User.Role.ADMIN, User.Role.LEAD):
        return json_error("Only Admin or Lead can publish announcements.", status=403)

    data = parse_json_body(request)
    if data is None:
        return json_error("Invalid JSON payload.")

    title = (data.get("title") or "").strip()
    body = (data.get("body") or "").strip()
    audience = (data.get("audience") or Announcement.Audience.ALL).strip().upper()
    is_pinned = bool(data.get("is_pinned", False))

    if not title or not body:
        return json_error("title and body are required.")
    if audience not in Announcement.Audience.values:
        return json_error("Invalid audience value.")

    item = Announcement.objects.create(
        title=title,
        body=body,
        audience=audience,
        is_pinned=is_pinned,
        created_by=user,
    )
    return JsonResponse(_serialize_announcement(item), status=201)


@require_http_methods(["PATCH", "DELETE"])
@role_required([User.Role.ADMIN, User.Role.LEAD])
def announcement_detail_view(request, announcement_id):
    try:
        item = Announcement.objects.select_related("created_by").get(id=announcement_id)
    except Announcement.DoesNotExist:
        return json_error("Announcement not found.", status=404)

    if request.method == "DELETE":
        item.delete()
        return JsonResponse({"detail": "Announcement deleted."})

    data = parse_json_body(request)
    if data is None:
        return json_error("Invalid JSON payload.")

    if "title" in data:
        title = (data["title"] or "").strip()
        if not title:
            return json_error("title cannot be empty.")
        item.title = title

    if "body" in data:
        body = (data["body"] or "").strip()
        if not body:
            return json_error("body cannot be empty.")
        item.body = body

    if "audience" in data:
        audience = str(data["audience"]).strip().upper()
        if audience not in Announcement.Audience.values:
            return json_error("Invalid audience value.")
        item.audience = audience

    if "is_pinned" in data:
        if not isinstance(data["is_pinned"], bool):
            return json_error("is_pinned must be a boolean.")
        item.is_pinned = data["is_pinned"]

    item.save()
    return JsonResponse(_serialize_announcement(item))