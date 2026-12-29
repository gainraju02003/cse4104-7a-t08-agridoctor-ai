from django.conf import settings
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from core.validators import validate_leaf_image
from crops.models import Crop, Disease

from .models import Prediction
from .serializers import PredictionSerializer
from .services.gemini_service import analyze_leaf


def match_disease(condition, crop=None):
    """Link the AI's condition name to a Disease row in our catalog (or None)."""
    diseases = Disease.objects.select_related("crop")
    if crop is not None:
        diseases = diseases.filter(crop=crop)
    wanted = condition.strip().lower()
    best = None
    for disease in diseases:
        name = disease.name.lower()
        if name == wanted:
            return disease
        if name in wanted or wanted in name:
            if best is None or len(name) > len(best.name):
                best = disease
    return best


def confidence_level(score):
    if score >= settings.CONFIDENCE_HIGH:
        return Prediction.Level.HIGH
    if score >= settings.CONFIDENCE_LOW:
        return Prediction.Level.MEDIUM
    return Prediction.Level.LOW


class AnalyzeView(APIView):
    """POST /api/predictions/analyze/  (multipart: image=<file>, crop=<optional crop id>)"""

    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        image = request.FILES.get("image")
        if image is None:
            raise ValidationError({"image": ["No image provided. Send it as multipart form-data with the key 'image'."]})

        crop = None
        crop_id = request.data.get("crop")
        if crop_id not in (None, ""):
            try:
                crop = Crop.objects.get(pk=int(crop_id))
            except (ValueError, TypeError, Crop.DoesNotExist):
                raise ValidationError({"crop": ["Invalid crop id."]})

        mime_type = validate_leaf_image(image)  # raises InvalidImage (400)
        image_bytes = image.read()
        image.seek(0)

        result = analyze_leaf(
            image_bytes,
            mime_type,
            crop_hint=crop.name if crop else None,
            known_conditions=list(Disease.objects.values_list("name", flat=True)),
        )  # raises AIServiceError (502) if Gemini fails

        disease = match_disease(result["condition"], crop)
        score = result["confidence"]
        warning = bool(result["uncertain"]) or score < settings.CONFIDENCE_LOW

        if disease:  # prefer our vetted catalog text when the condition is known
            guidance = "\n\n".join(filter(None, [disease.care_guidance, disease.prevention]))
        else:
            guidance = "\n\n".join(filter(None, [result["care_guidance"], result["prevention"]]))

        prediction = Prediction.objects.create(
            user=request.user,
            crop=crop or (disease.crop if disease else None),
            disease=disease,
            image=image,
            predicted_condition=result["condition"],
            confidence_score=score,
            confidence_level=confidence_level(score),
            low_confidence_warning=warning,
            care_guidance=guidance,
            ai_source=result["source"],
            raw_response=result["raw"],
        )
        data = PredictionSerializer(prediction, context={"request": request}).data
        return Response(data, status=status.HTTP_201_CREATED)


class PredictionListView(generics.ListAPIView):
    """GET /api/predictions/  - the current user's history, newest first"""

    serializer_class = PredictionSerializer

    def get_queryset(self):
        return Prediction.objects.filter(user=self.request.user).select_related("crop", "disease")


class PredictionDetailView(generics.RetrieveDestroyAPIView):
    """GET / DELETE /api/predictions/{id}/  - only the owner can see or delete"""

    serializer_class = PredictionSerializer

    def get_queryset(self):
        return Prediction.objects.filter(user=self.request.user).select_related("crop", "disease")

    def perform_destroy(self, instance):
        if instance.image:
            instance.image.delete(save=False)  # remove the file from disk too
        instance.delete()
