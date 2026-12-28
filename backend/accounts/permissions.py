# This file will handle the, Authentication/ AUthorization.

from functools import wraps
from django.http import JsonResponse

def role_required(*allowed_roles):
    def decorator(view_func):
        @wraps(view_func)
        def _wrapped(request, *args, **kwargs):
            if not request.user.is_authenticated:
                return JsonResponse({"detail": "Authentication required."}, status=401)
            if allowed_roles and request.user.role not in allowed_roles:
                return JsonResponse({"detail": "Permission denied."}, status=403)
            return view_func(request, *args, **kwargs)

        return _wrapped

    return decorator