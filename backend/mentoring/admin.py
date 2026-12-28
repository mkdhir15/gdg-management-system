from django.contrib import admin
from .models import MentorshipMapping

# Register your models here.

@admin.register(MentorshipMapping)
class MentorshipMappingAdmin(admin.ModelAdmin):
    list_display = ("id", "mentor", "mentee", "domain", "is_active", "created_at")
    list_filter = ("domain", "is_active")
    search_fields = ("mentor__email", "mentee__email", "domain")