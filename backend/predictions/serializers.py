from rest_framework import serializers

from .models import Prediction

DISCLAIMER = "Preliminary screening only. Consult an agricultural expert."
LOW_CONFIDENCE_MESSAGE = (
    "Low confidence: this result is uncertain. Retake a clear, close-up photo of a single leaf "
    "and consult an agricultural expert."
)


class PredictionSerializer(serializers.ModelSerializer):
    crop = serializers.SerializerMethodField()
    disease = serializers.SerializerMethodField()
    image = serializers.ImageField(read_only=True)
    warning_message = serializers.SerializerMethodField()
    disclaimer = serializers.SerializerMethodField()

    class Meta:
        model = Prediction
        fields = (
            "id", "crop", "disease", "image", "predicted_condition", "confidence_score",
            "confidence_level", "low_confidence_warning", "warning_message", "care_guidance",
            "ai_source", "created_at", "disclaimer",
        )
        read_only_fields = fields

    def get_crop(self, obj):
        return {"id": obj.crop_id, "name": obj.crop.name} if obj.crop_id else None

    def get_disease(self, obj):
        return {"id": obj.disease_id, "name": obj.disease.name} if obj.disease_id else None

    def get_warning_message(self, obj):
        return LOW_CONFIDENCE_MESSAGE if obj.low_confidence_warning else None

    def get_disclaimer(self, obj):
        return DISCLAIMER
