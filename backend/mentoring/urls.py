from django.urls import path
from mentoring import views

urlpatterns = [
    path('domains/', views.domains_list_view, name='mentoring-domains'),
    path('mentors/', views.mentors_list_view, name='mentoring-mentors'),
    path('mentees/', views.mentees_list_view, name='mentoring-mentees'),
    path('pairings/', views.pairings_view, name='mentoring-pairings'),
    path('pairings/<int:pairing_id>/end/', views.end_pairing_view, name='mentoring-end-pairing'),
]

