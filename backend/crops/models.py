from django.db import models


class Crop(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "crops"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Disease(models.Model):
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name="diseases")
    name = models.CharField(max_length=150)
    is_healthy = models.BooleanField(default=False)
    symptoms = models.TextField(blank=True)
    prevention = models.TextField(blank=True)
    care_guidance = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "diseases"
        ordering = ["crop__name", "name"]
        constraints = [models.UniqueConstraint(fields=["crop", "name"], name="unique_disease_per_crop")]

    def __str__(self):
        return self.name
