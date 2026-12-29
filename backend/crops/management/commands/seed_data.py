import json

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from crops.models import Crop, Disease


class Command(BaseCommand):
    help = "Load crops and diseases from database/seed_data.json (safe to run more than once)."

    def add_arguments(self, parser):
        parser.add_argument("--file", default=None, help="Path to a seed JSON file")

    def handle(self, *args, **options):
        path = options["file"] or settings.BASE_DIR.parent / "database" / "seed_data.json"
        try:
            with open(path, encoding="utf-8") as fh:
                data = json.load(fh)
        except (OSError, json.JSONDecodeError) as exc:
            raise CommandError(f"Could not read seed file {path}: {exc}")

        crops = diseases = 0
        for crop_data in data["crops"]:
            crop, _ = Crop.objects.update_or_create(
                name=crop_data["name"], defaults={"description": crop_data.get("description", "")}
            )
            crops += 1
            for d in crop_data.get("diseases", []):
                Disease.objects.update_or_create(
                    crop=crop,
                    name=d["name"],
                    defaults={
                        "is_healthy": d.get("is_healthy", False),
                        "symptoms": d.get("symptoms", ""),
                        "prevention": d.get("prevention", ""),
                        "care_guidance": d.get("care_guidance", ""),
                    },
                )
                diseases += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {crops} crops and {diseases} disease entries."))
