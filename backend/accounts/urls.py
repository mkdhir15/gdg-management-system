"""
accounts/urls.py - URL routing for accounts application.
Topic: Syllabus Phase 5 - URL routing.
"""

from django.urls import path
from accounts import views

urlpatterns = [
    path('csrf/', views.csrf_view, name='auth_csrf'),
    path('login/', views.login_view, name='auth_login'),
    path('logout/', views.logout_view, name='auth_logout'),
    path('me/', views.me_view, name='auth_me'),
    path('change-password/', views.change_password_view, name='auth_change_password'),
    path('users/', views.users_list_view, name='auth_users_list'),
    path('users/create/', views.user_create_view, name='auth_user_create'),
    path('users/<int:user_id>/reset-password/', views.user_reset_password_view, name='auth_user_reset_password'),
]

