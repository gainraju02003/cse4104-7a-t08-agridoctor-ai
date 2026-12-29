from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from crops.models import Crop, Disease


class Prediction(models.Model):
    class Level(models.TextChoices):
        HIGH = "high", "High"
        MEDIUM = "medium", "Medium"
        LOW = "low", "Low"

    class Source(models.TextChoices):
        GEMINI = "gemini", "Gemini"
        MOCK = "mock", "Mock"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="predictions")
    crop = models.ForeignKey(Crop, null=True, blank=True, on_delete=models.SET_NULL, related_name="predictions")
    disease = models.ForeignKey(Disease, null=True, blank=True, on_delete=models.SET_NULL, related_name="predictions")
    image = models.ImageField(upload_to="leaf_images/%Y/%m/", max_length=255)
    predicted_condition = models.CharField(max_length=200)
    confidence_score = models.DecimalField(
        max_digits=5, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    confidence_level = models.CharField(max_length=10, choices=Level.choices)
    low_confidence_warning = models.BooleanField(default=False)
    care_guidance = models.TextField(blank=True)
    ai_source = models.CharField(max_length=10, choices=Source.choices)
    raw_response = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "predictions"
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"{self.predicted_condition} ({self.confidence_score}%)"
