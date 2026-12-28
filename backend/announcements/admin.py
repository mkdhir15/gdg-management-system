from django.contrib import admin
from .models import Announcement

# Register your models here.

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "audience", "is_pinned", "created_by", "created_at")
    list_filter = ("audience", "is_pinned")
    search_fields = ("title", "body", "created_by__email")