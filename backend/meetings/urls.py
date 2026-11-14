from django.urls import path
from meetings import views

urlpatterns = [
    path('', views.meetings_view, name='meetings-list-create'),
    path('<int:meeting_id>/', views.meeting_detail_view, name='meetings-detail'),
    path('<int:meeting_id>/cancel/', views.cancel_meeting_view, name='meetings-cancel'),
]

