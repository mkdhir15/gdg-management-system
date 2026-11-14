from django.urls import path
from issues import views

urlpatterns = [
    path('complaints/', views.complaints_view, name='issues-complaints'),
    path('complaints/<int:complaint_id>/', views.complaint_detail_view, name='issues-complaint-detail'),
    path('complaints/<int:complaint_id>/resolve/', views.resolve_complaint_view, name='issues-complaint-resolve'),
]

