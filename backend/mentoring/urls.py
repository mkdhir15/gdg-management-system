from django.urls import path
from . import views

app_name = "mentoring"

urlpatterns = [
    path("mappings/", views.mappings_view, name="mappings"),
    path("mappings/<int:mapping_id>/", views.mapping_detail_view, name="mapping-detail"),
]