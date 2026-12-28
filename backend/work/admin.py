from django.contrib import admin
from .models import Task

# Register your models here.

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "domain", "assigned_to", "status", "due_date", "created_at")
    list_filter = ("status", "domain")
    search_fields = ("title", "assigned_to__email", "domain")