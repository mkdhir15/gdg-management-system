from django.urls import path
from events import views

urlpatterns = [
    path('', views.events_view, name='events-list-create'),
    path('<int:event_id>/', views.event_detail_view, name='events-detail'),
    path('<int:event_id>/rsvp/', views.event_rsvp_view, name='events-rsvp'),
]

