from django.urls import path
from . import views

app_name = "announcements"

urlpatterns = [
    path("", views.announcements_view, name="list"),
    path("<int:announcement_id>/", views.announcement_detail_view, name="detail"),
]