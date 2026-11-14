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
    check_http_url,
)
from mentoring.models import Domain, MentoringRelationship
from work.models import Task, Submission, Topic, Project


STATUS_LABELS_TASK = {
    'NOT_STARTED': 'Not Started',
    'IN_PROGRESS': 'In Progress',
    'DONE': 'Done',
    'APPROVED': 'Approved',
}

STATUS_LABELS_SUBMISSION = {
    'SUBMITTED': 'Submitted',
    'UNDER_REVIEW': 'Under Review',
    'APPROVED': 'Approved',
    'NEEDS_REVISION': 'Needs Revision',
}


def _task_payload(task, request_user):
    return {
        'id': task.id,
        'title': task.title,
        'description': task.description,
        'brief': task.brief,
        'tags': [t.strip() for t in task.tags.split(',') if t.strip()] if task.tags else [],
        'due_date': task.due_date.isoformat() if task.due_date else None,
        'status': task.status,
        'status_label': STATUS_LABELS_TASK.get(task.status, task.status),
        'domain': {'id': task.domain.id, 'name': task.domain.name} if task.domain else None,
        'mentee': {
            'id': task.mentee.id,
            'name': display_name(task.mentee),
        },
        'created_by': {
            'id': task.created_by.id,
            'name': display_name(task.created_by),
        },
        'created_at': task.created_at.isoformat(),
    }


def _submission_payload(sub, request_user):
    return {
        'id': sub.id,
        'task_id': sub.task.id,
        'task_title': sub.task.title,
        'submitted_by': {
            'id': sub.submitted_by.id,
            'name': display_name(sub.submitted_by),
        },
        'link': sub.link,
        'note': sub.note,
        'status': sub.status,
        'status_label': STATUS_LABELS_SUBMISSION.get(sub.status, sub.status),
        'score': sub.score,
        'mentor_feedback': sub.mentor_feedback,
        'reviewed_by': {
            'id': sub.reviewed_by.id,
            'name': display_name(sub.reviewed_by),
        } if sub.reviewed_by else None,
        'reviewed_at': sub.reviewed_at.isoformat() if sub.reviewed_at else None,
        'created_at': sub.created_at.isoformat(),
    }


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def tasks_view(request):
    if request.method == 'GET':
        qs = Task.objects.select_related('domain', 'mentee', 'created_by').order_by('-created_at')

        # Role Scoping (IDOR Protection)
        if request.user.role == 'MENTEE':
            qs = qs.filter(mentee=request.user)
        elif request.user.role == 'MENTOR':
            mentee_ids = MentoringRelationship.objects.filter(
                mentor=request.user, is_active=True
            ).values_list('mentee_id', flat=True)
            qs = qs.filter(mentee_id__in=mentee_ids)

        status_param = request.GET.get('status')
        if status_param and status_param != 'All':
            # Map label or code
            code = status_param.upper().replace(' ', '_')
            qs = qs.filter(status=code)

        domain_id = request.GET.get('domain_id')
        if domain_id:
            qs = qs.filter(domain_id=domain_id)

        items, meta = paginate(qs, request)
        data = [_task_payload(t, request.user) for t in items]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Create Task (ADMIN, LEAD, MENTOR only)
    if request.user.role == 'MENTEE':
        raise ApiError('Mentees cannot create tasks.', status=403)

    data = read_json_body(request)
    title = data.get('title', '').strip()
    if not title:
        raise ApiError('Task title is required.', status=400)

    mentee_id = data.get('mentee_id')
    if not mentee_id:
        raise ApiError('mentee_id is required.', status=400)

    mentee = User.objects.filter(id=mentee_id, role='MENTEE', is_active=True).first()
    if not mentee:
        raise ApiError('Valid mentee is required.', status=400)

    # If mentor is creating, ensure mentee is paired with this mentor
    if request.user.role == 'MENTOR':
        is_paired = MentoringRelationship.objects.filter(
            mentor=request.user, mentee=mentee, is_active=True
        ).exists()
        if not is_paired:
            raise ApiError('You can only assign tasks to your paired mentees.', status=403)

    domain = None
    domain_id = data.get('domain_id')
    if domain_id:
        domain = Domain.objects.filter(id=domain_id).first()

    due_date = data.get('due_date')

    task = Task.objects.create(
        title=title,
        description=data.get('description', ''),
        brief=data.get('brief', ''),
        tags=','.join(data.get('tags', [])) if isinstance(data.get('tags'), list) else data.get('tags', ''),
        due_date=due_date if due_date else None,
        domain=domain,
        mentee=mentee,
        created_by=request.user,
        status='NOT_STARTED',
    )

    return JsonResponse(_task_payload(task, request.user), status=201)


@require_http_methods(['GET', 'PATCH'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def task_detail_view(request, task_id):
    task = Task.objects.select_related('domain', 'mentee', 'created_by').filter(id=task_id).first()
    if not task:
        raise ApiError('Task not found.', status=404)

    # IDOR Check
    if request.user.role == 'MENTEE' and task.mentee != request.user:
        raise ApiError('Task not found.', status=404)

    if request.user.role == 'MENTOR':
        is_paired = MentoringRelationship.objects.filter(
            mentor=request.user, mentee=task.mentee, is_active=True
        ).exists()
        if not is_paired and task.created_by != request.user:
            raise ApiError('Task not found.', status=404)

    if request.method == 'GET':
        return JsonResponse(_task_payload(task, request.user), status=200)

    # PATCH - status update
    data = read_json_body(request)
    new_status = data.get('status', '').strip().upper().replace(' ', '_')

    valid_statuses = [code for code, _ in Task.STATUS_CHOICES]
    if new_status not in valid_statuses:
        raise ApiError(f"Invalid status '{new_status}'. Allowed: {valid_statuses}", status=400)

    # Authorization rules for status change
    if request.user.role == 'MENTEE':
        if new_status == 'APPROVED':
            raise ApiError('Mentees cannot approve tasks. Approval must be granted by a mentor or lead.', status=403)
        if new_status not in ('IN_PROGRESS', 'DONE'):
            raise ApiError('Mentees can only mark tasks as In Progress or Done.', status=403)

    task.status = new_status
    task.save(update_fields=['status', 'updated_at'])

    return JsonResponse(_task_payload(task, request.user), status=200)


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def submissions_view(request):
    if request.method == 'GET':
        qs = Submission.objects.select_related('task', 'submitted_by', 'reviewed_by').order_by('-created_at')

        # Role-based IDOR scoping
        if request.user.role == 'MENTEE':
            qs = qs.filter(submitted_by=request.user)
        elif request.user.role == 'MENTOR':
            mentee_ids = MentoringRelationship.objects.filter(
                mentor=request.user, is_active=True
            ).values_list('mentee_id', flat=True)
            qs = qs.filter(submitted_by_id__in=mentee_ids)

        task_id = request.GET.get('task_id')
        if task_id:
            qs = qs.filter(task_id=task_id)

        items, meta = paginate(qs, request)
        data = [_submission_payload(s, request.user) for s in items]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Submit task solution (MENTEE only, for their assigned task)
    if request.user.role != 'MENTEE':
        raise ApiError('Only mentees can submit task solutions.', status=403)

    data = read_json_body(request)
    task_id = data.get('task_id')
    link = data.get('link')
    note = data.get('note', '')

    if not task_id or not link:
        raise ApiError('task_id and submission link are required.', status=400)

    link = check_http_url(link)

    task = Task.objects.filter(id=task_id).first()
    if not task:
        raise ApiError('Task not found.', status=404)

    if task.mentee != request.user:
        raise ApiError('You can only submit work for tasks assigned to you.', status=403)

    submission = Submission.objects.create(
        task=task,
        submitted_by=request.user,
        link=link,
        note=note,
        status='SUBMITTED',
    )

    # Automatically advance task to DONE if it was in progress
    if task.status in ('NOT_STARTED', 'IN_PROGRESS'):
        task.status = 'DONE'
        task.save(update_fields=['status', 'updated_at'])

    return JsonResponse(_submission_payload(submission, request.user), status=201)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR')
@handle_api_errors
def review_submission_view(request, submission_id):
    submission = Submission.objects.select_related('task', 'submitted_by').filter(id=submission_id).first()
    if not submission:
        raise ApiError('Submission not found.', status=404)

    if request.user.role == 'MENTOR':
        is_paired = MentoringRelationship.objects.filter(
            mentor=request.user, mentee=submission.submitted_by, is_active=True
        ).exists()
        if not is_paired and submission.task.created_by != request.user:
            raise ApiError('You can only review submissions from your assigned mentees.', status=403)

    data = read_json_body(request)
    status_input = data.get('status', '').strip().upper().replace(' ', '_')
    if status_input not in ('APPROVED', 'NEEDS_REVISION'):
        raise ApiError("Status must be 'APPROVED' or 'NEEDS_REVISION'.", status=400)

    score = data.get('score')
    if score is not None:
        try:
            score = int(score)
            if score < 0 or score > 100:
                raise ValueError()
        except ValueError:
            raise ApiError('Score must be an integer between 0 and 100.', status=400)

    submission.status = status_input
    submission.score = score
    submission.mentor_feedback = data.get('mentor_feedback', '')
    submission.reviewed_by = request.user
    submission.reviewed_at = timezone.now()
    submission.save()

    # If approved, update parent task to APPROVED
    if status_input == 'APPROVED':
        submission.task.status = 'APPROVED'
        submission.task.save(update_fields=['status', 'updated_at'])

    return JsonResponse(_submission_payload(submission, request.user), status=200)


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def topics_view(request):
    if request.method == 'GET':
        qs = Topic.objects.select_related('domain', 'mentor').order_by('week_number')
        domain_id = request.GET.get('domain_id')
        if domain_id:
            qs = qs.filter(domain_id=domain_id)

        items, meta = paginate(qs, request)
        data = [
            {
                'id': t.id,
                'title': t.title,
                'description': t.description,
                'week_number': t.week_number,
                'resources': t.resources,
                'domain': {'id': t.domain.id, 'name': t.domain.name} if t.domain else None,
                'mentor': {'id': t.mentor.id, 'name': display_name(t.mentor)} if t.mentor else None,
            }
            for t in items
        ]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Create topic (ADMIN, LEAD, MENTOR)
    if request.user.role == 'MENTEE':
        raise ApiError('Mentees cannot create curriculum topics.', status=403)

    data = read_json_body(request)
    title = data.get('title', '').strip()
    if not title:
        raise ApiError('Topic title is required.', status=400)

    domain = None
    domain_id = data.get('domain_id')
    if domain_id:
        domain = Domain.objects.filter(id=domain_id).first()

    topic = Topic.objects.create(
        title=title,
        description=data.get('description', ''),
        week_number=int(data.get('week_number', 1)),
        resources=data.get('resources', ''),
        domain=domain,
        mentor=request.user if request.user.role == 'MENTOR' else None,
    )

    return JsonResponse({
        'id': topic.id,
        'title': topic.title,
        'description': topic.description,
        'week_number': topic.week_number,
        'resources': topic.resources,
    }, status=201)


@require_http_methods(['GET', 'POST'])
@role_required('ADMIN', 'LEAD', 'MENTOR', 'MENTEE')
@handle_api_errors
def projects_view(request):
    if request.method == 'GET':
        qs = Project.objects.select_related('domain', 'mentor').prefetch_related('mentees').order_by('-created_at')
        status_param = request.GET.get('status')
        if status_param and status_param != 'All':
            qs = qs.filter(status=status_param.upper().replace(' ', '_'))

        items, meta = paginate(qs, request)
        data = [
            {
                'id': p.id,
                'title': p.title,
                'description': p.description,
                'progress': p.progress,
                'status': p.status,
                'status_label': dict(Project.STATUS_CHOICES).get(p.status, p.status),
                'tech_stack': p.tech_stack,
                'repo_url': p.repo_url,
                'domain': {'id': p.domain.id, 'name': p.domain.name} if p.domain else None,
                'mentor': {'id': p.mentor.id, 'name': display_name(p.mentor)} if p.mentor else None,
                'mentees': [{'id': m.id, 'name': display_name(m)} for m in p.mentees.all()],
            }
            for p in items
        ]
        return JsonResponse({'results': data, **meta}, status=200)

    # POST - Create Project (ADMIN, LEAD, MENTOR)
    if request.user.role == 'MENTEE':
        raise ApiError('Mentees cannot create projects.', status=403)

    data = read_json_body(request)
    title = data.get('title', '').strip()
    if not title:
        raise ApiError('Project title is required.', status=400)

    domain = None
    domain_id = data.get('domain_id')
    if domain_id:
        domain = Domain.objects.filter(id=domain_id).first()

    project = Project.objects.create(
        title=title,
        description=data.get('description', ''),
        progress=int(data.get('progress', 0)),
        status='ACTIVE',
        tech_stack=data.get('tech_stack', ''),
        repo_url=data.get('repo_url', ''),
        domain=domain,
        mentor=request.user if request.user.role == 'MENTOR' else None,
    )

    mentee_ids = data.get('mentee_ids', [])
    if isinstance(mentee_ids, list) and mentee_ids:
        mentees = User.objects.filter(id__in=mentee_ids, role='MENTEE')
        project.mentees.set(mentees)

    return JsonResponse({
        'id': project.id,
        'title': project.title,
        'status': project.status,
        'progress': project.progress,
    }, status=201)

