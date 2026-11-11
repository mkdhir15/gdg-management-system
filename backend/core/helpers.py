"""
core/helpers.py - Reusable utilities, error handling, and formatting helpers.
Topic: Syllabus Phase 2 - Modules, Exception Handling, Functions, and Decorators.
"""

import functools
import json
from urllib.parse import urlparse
from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger
from django.http import JsonResponse


class ApiError(Exception):
    """
    Topic: Syllabus Phase 2 - Custom exceptions.
    Represents an application-level API error with an HTTP status code.
    """
    def __init__(self, message, status=400, errors=None):
        super().__init__(message)
        self.message = message
        self.status = status
        self.errors = errors


def json_error(message, status=400, errors=None):
    """
    Topic: Syllabus Phase 4 - JSON responses and HTTP status codes.
    Returns a standardized JSON error response.
    """
    payload = {'error': message}
    if errors:
        payload['errors'] = errors
    return JsonResponse(payload, status=status)


def handle_api_errors(view_func):
    """
    Topic: Syllabus Phase 2 - Decorators.
    Catches ApiError and unhandled exceptions, returning standard JSON error responses.
    """
    @functools.wraps(view_func)
    def _wrapped(request, *args, **kwargs):
        try:
            return view_func(request, *args, **kwargs)
        except ApiError as exc:
            if exc.errors:
                return JsonResponse({'error': exc.message, 'errors': exc.errors}, status=exc.status)
            return JsonResponse({'error': exc.message}, status=exc.status)
    return _wrapped


def read_json_body(request):
    """
    Topic: Syllabus Phase 2 - JSON deserialization and error handling.
    Parses request.body as a JSON dictionary. Raises ApiError 400 if invalid or not a dict.
    """
    if not request.body:
        return {}
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise ApiError('Invalid JSON payload.', status=400)

    if not isinstance(data, dict):
        raise ApiError('JSON payload must be an object.', status=400)
    return data


def form_errors_to_dict(form):
    """
    Topic: Syllabus Phase 5 - Django form validation.
    Flattens Django Form error messages into a simple dictionary.
    """
    errors = {}
    for field, error_list in form.errors.items():
        errors[field] = error_list[0] if error_list else 'Invalid value.'
    return errors


def display_name(user):
    """
    Topic: Syllabus Phase 1 - String methods and conditionals.
    Returns the user's full name, falling back to first name or 'Unnamed member'.
    PRIVACY GUARANTEE: Never falls back to username or email.
    """
    if not user:
        return 'Unnamed member'
    full = f"{user.first_name} {user.last_name}".strip()
    if full:
        return full
    if getattr(user, 'first_name', ''):
        return user.first_name
    return 'Unnamed member'


def user_brief(user):
    """
    Topic: Syllabus Phase 1 - Dictionaries.
    Returns minimal public user payload for mentors/mentees (never exposes email).
    """
    return {
        'id': user.id,
        'name': display_name(user),
        'role': getattr(user, 'role', ''),
    }


def user_with_email(user):
    """
    Topic: Syllabus Phase 1 - Dictionaries.
    Returns full user payload including email (restricted to Admin and Lead only).
    """
    return {
        'id': user.id,
        'name': display_name(user),
        'email': getattr(user, 'email', ''),
        'role': getattr(user, 'role', ''),
    }


def require_roles(user, *roles):
    """
    Topic: Syllabus Phase 1 - Conditionals and variable arguments.
    Checks if the user has one of the allowed roles, raising ApiError 403 otherwise.
    """
    if not user or not user.is_authenticated:
        raise ApiError('Authentication required.', status=401)
    if roles and getattr(user, 'role', None) not in roles:
        raise ApiError('Permission denied.', status=403)


def paginate(queryset, request, default_page_size=20, max_page_size=100):
    """
    Topic: Syllabus Phase 6 - QuerySet pagination.
    Paginates a queryset using ?page= and ?page_size=.
    Returns (page_items, meta_dict).
    """
    page_param = request.GET.get('page', '1')
    page_size_param = request.GET.get('page_size', str(default_page_size))

    try:
        page_num = int(page_param)
        page_size = int(page_size_param)
    except ValueError:
        raise ApiError('Invalid pagination parameters.', status=400)

    if page_num < 1:
        raise ApiError('Page number must be at least 1.', status=400)
    if page_size < 1 or page_size > max_page_size:
        raise ApiError(f'Page size must be between 1 and {max_page_size}.', status=400)

    paginator = Paginator(queryset, page_size)
    try:
        page_obj = paginator.page(page_num)
        items = list(page_obj.object_list)
    except (EmptyPage, PageNotAnInteger):
        items = []

    meta = {
        'count': paginator.count,
        'page': page_num,
        'page_size': page_size,
    }
    return items, meta


def get_order(request, allowed_fields, default='-created_at'):
    """
    Topic: Syllabus Phase 1 - List and dictionary lookups.
    Safely retrieves ordering field from ?order= query param against a whitelist.
    """
    order = request.GET.get('order')
    if not order:
        return default
    if order in allowed_fields:
        return order
    return default


def bool_param(request, name, default=False):
    """
    Topic: Syllabus Phase 1 - Boolean logic and string comparison.
    Parses a boolean query param (e.g., ?active=true / ?active=false).
    """
    val = request.GET.get(name)
    if val is None:
        return default
    return val.strip().lower() in ('true', '1', 'yes')


def check_http_url(value):
    """
    Topic: Syllabus Phase 2 - Regex/URL parsing and validation.
    Ensures URL uses http or https scheme only. Raises ApiError 400 on failure.
    """
    if not value or not isinstance(value, str):
        raise ApiError('A valid URL is required.', status=400)
    parsed = urlparse(value.strip())
    if parsed.scheme.lower() not in ('http', 'https') or not parsed.netloc:
        raise ApiError('URL must begin with http:// or https:// and include a valid domain.', status=400)
    return value.strip()


def label_to_code(mapping, text):
    """
    Topic: Syllabus Phase 1 - Dictionary lookups.
    Accepts either an internal code or a human UI label from a STATUS_LABELS mapping.
    Raises ApiError 400 for unknown values.
    """
    if not text or not isinstance(text, str):
        raise ApiError('Invalid value provided.', status=400)
    clean = text.strip()

    # Exact code match
    if clean in mapping:
        return clean

    # Label-to-code lookup (case-insensitive)
    for code, label in mapping.items():
        if label.lower() == clean.lower() or code.lower() == clean.lower():
            return code

    allowed = list(mapping.values())
    raise ApiError(f"Invalid choice '{text}'. Allowed options: {', '.join(allowed)}.", status=400)
