from django.urls import path

from .views import AnalyzeView, PredictionDetailView, PredictionListView

urlpatterns = [
    path("analyze/", AnalyzeView.as_view(), name="analyze"),
    path("", PredictionListView.as_view(), name="prediction-list"),
    path("<int:pk>/", PredictionDetailView.as_view(), name="prediction-detail"),
]
