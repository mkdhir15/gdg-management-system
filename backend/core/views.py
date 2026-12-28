from django.shortcuts import render
from django.db import connections
from django.db.utils import OperationalError
from django.http import JsonResponse
from django.views.decorators.http import require_GET

# Create your views here.

@require_GET
def health_view(request):
    try:
        connections["default"].cursor()
        db_ok = True
    except OperationalError:
        db_ok = False

    return JsonResponse(
        {"status": "ok" if db_ok else "degraded", "db": db_ok},
        status=200 if db_ok else 503,
    )