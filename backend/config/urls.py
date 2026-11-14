from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('gdg-admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
]
