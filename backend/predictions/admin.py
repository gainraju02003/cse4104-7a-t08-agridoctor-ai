from django.contrib import admin

from .models import Prediction


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "predicted_condition", "confidence_score", "confidence_level",
                    "low_confidence_warning", "ai_source", "created_at")
    list_filter = ("confidence_level", "low_confidence_warning", "ai_source")
    search_fields = ("predicted_condition", "user__username")
    readonly_fields = ("raw_response", "created_at")
