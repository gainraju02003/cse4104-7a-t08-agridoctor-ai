from django.contrib import admin

from .models import Crop, Disease


class DiseaseInline(admin.TabularInline):
    model = Disease
    extra = 0
    fields = ("name", "is_healthy")
    show_change_link = True


@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "created_at")
    search_fields = ("name",)
    inlines = [DiseaseInline]


@admin.register(Disease)
class DiseaseAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "crop", "is_healthy")
    list_filter = ("crop", "is_healthy")
    search_fields = ("name", "symptoms")
