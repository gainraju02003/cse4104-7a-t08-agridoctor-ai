from rest_framework import serializers

from .models import Crop, Disease


class DiseaseSerializer(serializers.ModelSerializer):
    crop_name = serializers.CharField(source="crop.name", read_only=True)

    class Meta:
        model = Disease
        fields = ("id", "crop", "crop_name", "name", "is_healthy", "symptoms", "prevention", "care_guidance")


class DiseaseBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Disease
        fields = ("id", "name", "is_healthy")


class CropSerializer(serializers.ModelSerializer):
    class Meta:
        model = Crop
        fields = ("id", "name", "description")


class CropDetailSerializer(serializers.ModelSerializer):
    diseases = DiseaseBriefSerializer(many=True, read_only=True)

    class Meta:
        model = Crop
        fields = ("id", "name", "description", "diseases")
