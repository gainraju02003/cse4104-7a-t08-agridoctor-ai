from django.urls import path

from .views import CropDetailView, CropListView, DiseaseDetailView, DiseaseListView

urlpatterns = [
    path("crops/", CropListView.as_view(), name="crop-list"),
    path("crops/<int:pk>/", CropDetailView.as_view(), name="crop-detail"),
    path("diseases/", DiseaseListView.as_view(), name="disease-list"),
    path("diseases/<int:pk>/", DiseaseDetailView.as_view(), name="disease-detail"),
]
