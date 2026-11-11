"""
accounts/views.py - Authentication and User Management API views.
Topic: Syllabus Phase 5 - Function-based views, JSON responses, CSRF.
"""

from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods

from accounts.models import User
from accounts.permissions import role_required
from accounts.utils import generate_temp_password
from core.helpers import (
    ApiError,
    handle_api_errors,
    read_json_body,
    display_name,
    paginate,
    get_order,
)


def _client_ip(request):
    """Retrieves client IP address for rate-limiting."""
    x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded:
        return x_forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', '127.0.0.1')


def _user_payload(user):
    """Formats safe user payload for responses."""
    return {
        'id': user.id,
        'name': display_name(user),
        'email': user.email,
        'role': user.role,
        'must_change_password': user.must_change_password,
    }


@require_http_methods(['GET'])
@ensure_csrf_cookie
def csrf_view(request):
    """
    GET csrf/ - Sets CSRF cookie in browser and returns success message.
    """
    # 1 check the input: None needed for GET
    # 2 check permission: Public endpoint
    # 3 do the database work: None
    # 4 return the JSON
    return JsonResponse({'detail': 'CSRF cookie set'})


@require_http_methods(['POST'])
@handle_api_errors
def login_view(request):
    """
    POST login/ - Authenticates user by email and password.
    Enforces 5-attempt rate limit per email+IP for 15 minutes.
    """
    # 1 check the input
    data = read_json_body(request)
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        raise ApiError('Email and password are required.', status=400)

    # 2 check permission and rate limiting
    ip = _client_ip(request)
    cache_key = f"lockout:{ip}:{email}"
    attempts = cache.get(cache_key, 0)
    if attempts >= 5:
        return JsonResponse(
            {'error': 'Too many failed login attempts. Locked out for 15 minutes.'},
            status=429
        )

    # 3 do the database work
    # Lookup case-insensitively by email
    user = User.objects.filter(email__iexact=email).first()
    if not user or not user.check_password(password):
        cache.set(cache_key, attempts + 1, timeout=15 * 60)
        return JsonResponse({'error': 'Invalid email or password.'}, status=401)

    if not user.is_active:
        return JsonResponse({'error': 'Account is disabled.'}, status=401)

    cache.delete(cache_key)
    login(request, user)  # Rotates session automatically

    # 4 return the JSON
    return JsonResponse({'user': _user_payload(user)}, status=200)


@require_http_methods(['POST'])
@handle_api_errors
def logout_view(request):
    """
    POST logout/ - Logs out user and destroys session.
    """
    # 1 check the input: None
    # 2 check permission: Any logged in or anonymous user
    # 3 do the database work
    logout(request)

    # 4 return the JSON
    return JsonResponse({'success': True}, status=200)


@require_http_methods(['GET'])
@handle_api_errors
def me_view(request):
    """
    GET me/ - Returns currently authenticated user details.
    """
    # 1 check the input: None
    # 2 check permission
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required.'}, status=401)

    # 3 do the database work: Loaded from request.user
    # 4 return the JSON
    return JsonResponse({'user': _user_payload(request.user)}, status=200)


@require_http_methods(['POST'])
@handle_api_errors
def change_password_view(request):
    """
    POST change-password/ - Allows user to change their password.
    """
    # 1 check the input
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required.'}, status=401)

    data = read_json_body(request)
    old_password = data.get('old_password', '')
    new_password = data.get('new_password', '')

    if not old_password or not new_password:
        raise ApiError('Current password and new password are required.', status=400)

    # 2 check permission and current password verification
    if not request.user.check_password(old_password):
        return JsonResponse({'error': 'Incorrect current password.'}, status=400)

    # 3 do the database work
    try:
        validate_password(new_password, user=request.user)
    except ValidationError as err:
        return JsonResponse(
            {'error': '; '.join(err.messages), 'errors': {'new_password': list(err.messages)}},
            status=400
        )

    request.user.set_password(new_password)
    request.user.must_change_password = False
    request.user.save()
    update_session_auth_hash(request, request.user)

    # 4 return the JSON
    return JsonResponse({'success': True, 'message': 'Password changed successfully.'}, status=200)


@require_http_methods(['GET'])
@role_required('ADMIN', 'LEAD')
@handle_api_errors
def users_list_view(request):
    """
    GET users/ - Lists chapter users with filtering and pagination.
    Restricted to ADMIN and LEAD.
    """
    # 1 check the input
    role_filter = request.GET.get('role')
    search_query = request.GET.get('q')
    order = get_order(request, ['id', '-id', 'email', '-email', 'first_name', '-first_name', 'role', '-role'], 'id')

    # 2 check permission: Enforced by @role_required('ADMIN', 'LEAD')
    # 3 do the database work
    qs = User.objects.all().order_by(order)
    if role_filter and role_filter in User.Role.values:
        qs = qs.filter(role=role_filter)

    if search_query:
        q_term = search_query.strip()
        qs = qs.filter(
            Q(first_name__icontains=q_term) |
            Q(last_name__icontains=q_term) |
            Q(email__icontains=q_term)
        )

    items, meta = paginate(qs, request)
    results = [_user_payload(u) for u in items]

    # 4 return the JSON
    return JsonResponse({**meta, 'results': results}, status=200)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD')
@handle_api_errors
def user_create_view(request):
    """
    POST users/create/ - Creates a new MENTOR or MENTEE user.
    Restricted to ADMIN and LEAD.
    """
    # 1 check the input
    data = read_json_body(request)
    first_name = data.get('first_name', '').strip()
    last_name = data.get('last_name', '').strip()
    email = data.get('email', '').strip().lower()
    role = data.get('role', '').strip().upper()

    errors = {}
    if not first_name:
        errors['first_name'] = 'First name is required.'
    if not email or '@' not in email:
        errors['email'] = 'A valid email is required.'
    elif User.objects.filter(email__iexact=email).exists():
        errors['email'] = 'A user with this email already exists.'

    # 2 check permission and target role restrictions
    if role not in (User.Role.MENTOR, User.Role.MENTEE):
        return JsonResponse(
            {'error': 'Creating ADMIN or LEAD through the API is not allowed.'},
            status=400
        )

    if errors:
        return JsonResponse({'error': 'Validation failed.', 'errors': errors}, status=400)

    # 3 do the database work
    temp_password = generate_temp_password()
    user = User(
        first_name=first_name,
        last_name=last_name,
        email=email,
        username=email,
        role=role,
        must_change_password=True,
        created_by=request.user,
    )
    user.set_password(temp_password)
    user.save()

    # 4 return the JSON
    res = JsonResponse({
        'user': _user_payload(user),
        'temp_password': temp_password,
    }, status=201)
    res['Cache-Control'] = 'no-store'
    return res


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD')
@handle_api_errors
def user_reset_password_view(request, user_id):
    """
    POST users/<id>/reset-password/ - Generates a new temp password for a mentor or mentee.
    Restricted to ADMIN and LEAD.
    """
    # 1 check the input
    # 2 check permission: Enforced by @role_required
    # 3 do the database work
    target_user = User.objects.filter(
        id=user_id,
        is_active=True,
        role__in=[User.Role.MENTOR, User.Role.MENTEE]
    ).first()

    if not target_user:
        return JsonResponse({'error': 'User not found.'}, status=404)

    temp_password = generate_temp_password()
    target_user.set_password(temp_password)
    target_user.must_change_password = True
    target_user.save()

    # 4 return the JSON
    res = JsonResponse({
        'user': _user_payload(target_user),
        'temp_password': temp_password,
    }, status=200)
    res['Cache-Control'] = 'no-store'
    return res
