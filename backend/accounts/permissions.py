"""
accounts/permissions.py - Role-based authorization decorator.
Topic: Syllabus Phase 2 - Decorators and Higher-Order Functions.
"""

import functools
from django.http import JsonResponse


def role_required(*allowed_roles):
    """
    Topic: Syllabus Phase 2 - Decorator pattern.
    Enforces authentication, password change restriction, and role authorization.
    Returns:
      401 if unauthenticated.
      403 if user must_change_password is True.
      403 if user's role is not in allowed_roles.
    """
    def decorator(view_func):
        @functools.wraps(view_func)
        def _wrapped_view(request, *args, **kwargs):
            # Step 1: Check authentication
            if not request.user.is_authenticated:
                return JsonResponse({'error': 'Authentication required.'}, status=401)

            # Step 2: Enforce forced password reset before access
            if getattr(request.user, 'must_change_password', False):
                return JsonResponse(
                    {'error': 'Password change required before accessing this resource.'},
                    status=403
                )

            # Step 3: Check role membership
            if allowed_roles:
                user_role = getattr(request.user, 'role', None)
                if user_role not in allowed_roles:
                    return JsonResponse({'error': 'Permission denied.'}, status=403)

            return view_func(request, *args, **kwargs)
        return _wrapped_view
    return decorator

