from django.shortcuts import render
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from django.utils.dateparse import parse_date
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from core.utils import json_error, parse_json_body
from .models import Task

UserModel = get_user_model()

# Create your views here.

def _serialize_task(task):
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "domain": task.domain,
        "assigned_by": task.assigned_by.email if task.assigned_by else None,
        "assigned_to": {
            "id": task.assigned_to.id,
            "email": task.assigned_to.email,
            "full_name": task.assigned_to.full_name,
        },
        "due_date": task.due_date.isoformat() if task.due_date else None,
        "status": task.status,
        "submission_url": task.submission_url,
        "submission_notes": task.submission_notes,
        "review_notes": task.review_notes,
        "created_at": task.created_at.isoformat(),
    }


@require_http_methods(["GET", "POST"])
@role_required()
def tasks_view(request):
    user = request.user

    if request.method == "GET":
        qs = Task.objects.select_related("assigned_by", "assigned_to")
        if user.role in (User.Role.ADMIN, User.Role.LEAD):
            pass
        elif user.role == User.Role.MENTOR:
            qs = qs.filter(assigned_by=user)
        else:
            qs = qs.filter(assigned_to=user)

        status_filter = (request.GET.get("status") or "").strip().upper()
        if status_filter:
            qs = qs.filter(status=status_filter)

        return JsonResponse({"tasks": [_serialize_task(t) for t in qs]})

    if user.role not in (User.Role.ADMIN, User.Role.LEAD, User.Role.MENTOR):
        return json_error("Only Admin, Lead, or Mentor can assign tasks.", status=403)

    data = parse_json_body(request)
    if data is None:
        return json_error("Invalid JSON payload.")

    title = (data.get("title") or "").strip()
    domain = (data.get("domain") or "").strip()
    assigned_to_id = data.get("assigned_to_id")

    if not title or not domain or not assigned_to_id:
        return json_error("title, domain, and assigned_to_id are required.")

    try:
        assignee = UserModel.objects.get(id=assigned_to_id, is_active=True)
    except UserModel.DoesNotExist:
        return json_error("Assignee user not found.", status=404)

    due_date = None
    if data.get("due_date"):
        due_date = parse_date(str(data["due_date"]))
        if not due_date:
            return json_error("due_date must be YYYY-MM-DD.")

    task = Task.objects.create(
        title=title,
        description=(data.get("description") or "").strip(),
        domain=domain,
        assigned_by=user,
        assigned_to=assignee,
        due_date=due_date,
    )
    return JsonResponse(_serialize_task(task), status=201)


@require_http_methods(["PATCH"])
@role_required()
def task_detail_view(request, task_id):
    user = request.user

    try:
        task = Task.objects.select_related("assigned_by", "assigned_to").get(id=task_id)
    except Task.DoesNotExist:
        return json_error("Task not found.", status=404)

    data = parse_json_body(request)
    if data is None:
        return json_error("Invalid JSON payload.")

    is_reviewer = user.role in (User.Role.ADMIN, User.Role.LEAD) or task.assigned_by_id == user.id
    is_assignee = task.assigned_to_id == user.id

    if not is_reviewer and not is_assignee:
        return json_error("Not allowed to update this task.", status=403)

    if "submission_url" in data and is_assignee:
        task.submission_url = (data["submission_url"] or "").strip()
        task.submission_notes = (data.get("submission_notes") or task.submission_notes).strip()
        task.status = Task.Status.SUBMITTED

    if "status" in data:
        next_status = str(data["status"]).upper()
        if is_reviewer and next_status in Task.Status.values:
            task.status = next_status
            if "review_notes" in data:
                task.review_notes = (data["review_notes"] or "").strip()
        elif is_assignee and next_status == Task.Status.SUBMITTED:
            task.status = Task.Status.SUBMITTED
        else:
            return json_error("Invalid status transition for your role.", status=403)

    task.save()
    return JsonResponse(_serialize_task(task))