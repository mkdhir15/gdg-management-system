from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('gdg-admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/mentoring/', include('mentoring.urls')),
    path('api/work/', include('work.urls')),
    path('api/meetings/', include('meetings.urls')),
    path('api/events/', include('events.urls')),
    path('api/announcements/', include('announcements.urls')),
    path('api/issues/', include('issues.urls')),
    path('api/dashboard/', include('issues.dashboard_urls')),
]
