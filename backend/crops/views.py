from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import Crop, Disease
from .serializers import CropDetailSerializer, CropSerializer, DiseaseSerializer


class CropListView(generics.ListAPIView):
    """GET /api/crops/"""

    queryset = Crop.objects.all()
    serializer_class = CropSerializer


class CropDetailView(generics.RetrieveAPIView):
    """GET /api/crops/{id}/  (includes the crop's diseases)"""

    queryset = Crop.objects.prefetch_related("diseases")
    serializer_class = CropDetailSerializer


class DiseaseListView(generics.ListAPIView):
    """GET /api/diseases/?crop={id}"""

    serializer_class = DiseaseSerializer

    def get_queryset(self):
        queryset = Disease.objects.select_related("crop")
        crop_id = self.request.query_params.get("crop")
        if crop_id not in (None, ""):
            try:
                queryset = queryset.filter(crop_id=int(crop_id))
            except ValueError:
                raise ValidationError({"crop": ["Must be a valid crop id."]})
        return queryset


class DiseaseDetailView(generics.RetrieveAPIView):
    """GET /api/diseases/{id}/"""

    queryset = Disease.objects.select_related("crop")
    serializer_class = DiseaseSerializer
