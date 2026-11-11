"""
accounts/admin.py - Admin dashboard configuration for Custom User.
Topic: Syllabus Phase 6 - Django Admin customization.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from accounts.models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    """
    Topic: Syllabus Phase 3 - Customizing inherited UserAdmin class.
    """
    model = User
    list_display = ('id', 'email', 'first_name', 'last_name', 'role', 'must_change_password', 'is_staff', 'is_active')
    list_filter = ('role', 'is_staff', 'is_superuser', 'must_change_password', 'is_active')
    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('id',)

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('first_name', 'last_name', 'linkedin_url')}),
        ('Chapter Role & Security', {'fields': ('role', 'must_change_password', 'created_by')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'role', 'password1', 'password2'),
        }),
    )
