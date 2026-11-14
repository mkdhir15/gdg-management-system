from django.urls import path
from announcements import views

urlpatterns = [
    path('', views.announcements_view, name='announcements-list-create'),
    path('<int:announcement_id>/', views.announcement_detail_view, name='announcements-detail'),
]

