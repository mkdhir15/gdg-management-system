from django.urls import path
from . import views

app_name = "work"

urlpatterns = [
    path("tasks/", views.tasks_view, name="tasks"),
    path("tasks/<int:task_id>/", views.task_detail_view, name="task-detail"),
]