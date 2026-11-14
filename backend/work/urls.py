from django.urls import path
from work import views

urlpatterns = [
    path('tasks/', views.tasks_view, name='work-tasks'),
    path('tasks/<int:task_id>/', views.task_detail_view, name='work-task-detail'),
    path('submissions/', views.submissions_view, name='work-submissions'),
    path('submissions/<int:submission_id>/review/', views.review_submission_view, name='work-submission-review'),
    path('topics/', views.topics_view, name='work-topics'),
    path('projects/', views.projects_view, name='work-projects'),
]

