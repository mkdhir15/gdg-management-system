import json
from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST
from .permissions import role_required
# Create your views here.

def _parse_body(request):
    if not request.body:
        return{}
    try:
        return json.loads(request.body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None

@require_GET
@ensure_csrf_cookie
def csrf_view(request):
    return JsonResponse({"detail": "CSRF cookie set."})

@require_POST
def login_view(request):
    payload = _parse_body(request)
    if payload is None:
        return JsonResponse({"detail": "Invalid JSON."}, status=400)

    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    if not email or not password:
        return JsonResponse({"detail": "Email and password are required."}, status=400)

    user = authenticate(request, email=email, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid credentials."}, status=401)
    if not user.is_active:
        return JsonResponse({"detail": "Account is inactive."}, status=403)

    login(request, user)
    return JsonResponse(
        {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "must_change_password": user.must_change_password,
        }
    )

@require_POST
def logout_view(request):
    logout(request)
    return JsonResponse({"detail": "Logged out."})


@require_GET
@role_required()
def me_view(request):
    user = request.user
    return JsonResponse(
        {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "must_change_password": user.must_change_password,
        }
    )