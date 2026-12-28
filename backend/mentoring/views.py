from django.shortcuts import render
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from core.utils import json_error, parse_json_body
from .models import MentorshipMapping

UserModel = get_user_model()

# Create your views here.

def _serialize_mapping(mapping):
    return {
        "id": mapping.id,
        "mentor": {
            "id": mapping.mentor.id,
            "email": mapping.mentor.email,
            "full_name": mapping.mentor.full_name,
        },
        "mentee": {
            "id": mapping.mentee.id,
            "email": mapping.mentee.email,
            "full_name": mapping.mentee.full_name,
        },
        "domain": mapping.domain,
        "is_active": mapping.is_active,
        "created_at": mapping.created_at.isoformat(),
    }


@require_http_methods(["GET", "POST"])
@role_required()
def mappings_view(request):
    user = request.user

    if request.method == "GET":
        qs = MentorshipMapping.objects.select_related("mentor", "mentee")
        if user.role in (User.Role.ADMIN, User.Role.LEAD):
            pass
        elif user.role == User.Role.MENTOR:
            qs = qs.filter(mentor=user, is_active=True)
        else:
            qs = qs.filter(mentee=user, is_active=True)

        return JsonResponse({"mappings": [_serialize_mapping(m) for m in qs]})

    if user.role not in (User.Role.ADMIN, User.Role.LEAD):
        return json_error("Only Admin or Lead can assign mentors.", status=403)

    data = parse_json_body(request)
    if data is None:
        return json_error("Invalid JSON payload.")

    mentor_id = data.get("mentor_id")
    mentee_id = data.get("mentee_id")
    domain = (data.get("domain") or "").strip()

    if not mentor_id or not mentee_id or not domain:
        return json_error("mentor_id, mentee_id, and domain are required.")
    if mentor_id == mentee_id:
        return json_error("Mentor and mentee cannot be the same user.")

    try:
        mentor = UserModel.objects.get(id=mentor_id, role=User.Role.MENTOR, is_active=True)
    except UserModel.DoesNotExist:
        return json_error("Active user with MENTOR role not found.", status=404)

    try:
        mentee = UserModel.objects.get(id=mentee_id, role=User.Role.MENTEE, is_active=True)
    except UserModel.DoesNotExist:
        return json_error("Active user with MENTEE role not found.", status=404)

    try:
        mapping = MentorshipMapping.objects.create(
            mentor=mentor,
            mentee=mentee,
            domain=domain,
        )
    except IntegrityError:
        return json_error("This mentor-mentee pair already exists for this domain.", status=409)

    return JsonResponse(_serialize_mapping(mapping), status=201)


@require_http_methods(["PATCH"])
@role_required([User.Role.ADMIN, User.Role.LEAD])
def mapping_detail_view(request, mapping_id):
    try:
        mapping = MentorshipMapping.objects.select_related("mentor", "mentee").get(id=mapping_id)
    except MentorshipMapping.DoesNotExist:
        return json_error("Mentorship mapping not found.", status=404)

    data = parse_json_body(request)
    if data is None:
        return json_error("Invalid JSON payload.")

    if "is_active" in data:
        if not isinstance(data["is_active"], bool):
            return json_error("is_active must be a boolean.")
        mapping.is_active = data["is_active"]

    if "domain" in data:
        domain = (data["domain"] or "").strip()
        if not domain:
            return json_error("domain cannot be empty.")
        mapping.domain = domain

    try:
        mapping.save()
    except IntegrityError:
        return json_error("Duplicate mentor-mentee-domain mapping.", status=409)

    return JsonResponse(_serialize_mapping(mapping))