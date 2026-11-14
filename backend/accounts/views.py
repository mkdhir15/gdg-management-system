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
    x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded:
        return x_forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', '127.0.0.1')


def _user_payload(user):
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
    return JsonResponse({'detail': 'CSRF cookie set'})


@require_http_methods(['POST'])
@handle_api_errors
def login_view(request):
    data = read_json_body(request)
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        raise ApiError('Email and password are required.', status=400)

    ip = _client_ip(request)
    cache_key = f"lockout:{ip}:{email}"
    attempts = cache.get(cache_key, 0)
    if attempts >= 5:
        return JsonResponse(
            {'error': 'Too many failed login attempts. Locked out for 15 minutes.'},
            status=429
        )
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
    logout(request)
    return JsonResponse({'success': True}, status=200)


@require_http_methods(['GET'])
@handle_api_errors
def me_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required.'}, status=401)
    return JsonResponse({'user': _user_payload(request.user)}, status=200)


@require_http_methods(['POST'])
@handle_api_errors
def change_password_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Authentication required.'}, status=401)

    data = read_json_body(request)
    old_password = data.get('old_password', '')
    new_password = data.get('new_password', '')

    if not old_password or not new_password:
        raise ApiError('Current password and new password are required.', status=400)

    if not request.user.check_password(old_password):
        return JsonResponse({'error': 'Incorrect current password.'}, status=400)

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
    role_filter = request.GET.get('role')
    search_query = request.GET.get('q')
    order = get_order(request, ['id', '-id', 'email', '-email', 'first_name', '-first_name', 'role', '-role'], 'id')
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
    return JsonResponse({**meta, 'results': results}, status=200)


@require_http_methods(['POST'])
@role_required('ADMIN', 'LEAD')
@handle_api_errors
def user_create_view(request):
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
    if role not in (User.Role.MENTOR, User.Role.MENTEE):
        return JsonResponse(
            {'error': 'Creating ADMIN or LEAD through the API is not allowed.'},
            status=400
        )

    if errors:
        return JsonResponse({'error': 'Validation failed.', 'errors': errors}, status=400)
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
    res = JsonResponse({
        'user': _user_payload(target_user),
        'temp_password': temp_password,
    }, status=200)
    res['Cache-Control'] = 'no-store'
    return res
