"""
URL configuration for config project.
Topic: Syllabus Phase 5 - URL routing and include.
"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('gdg-admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
]
