from django.conf import settings
from PIL import Image

from core.exceptions import InvalidImage


def validate_leaf_image(file):
    """Validate an uploaded leaf photo. Returns its MIME type ("image/jpeg"/"image/png").

    Checks: extension, size, non-empty, and that the content really is a JPEG/PNG
    (verified with Pillow, so renaming a .txt file to .jpg does not pass).
    """
    name = getattr(file, "name", "") or ""
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in settings.ALLOWED_IMAGE_EXTENSIONS:
        raise InvalidImage("Only JPG and PNG images are allowed.")

    if file.size == 0:
        raise InvalidImage("The uploaded file is empty.")
    if file.size > settings.MAX_UPLOAD_MB * 1024 * 1024:
        raise InvalidImage(f"Image is too large. Maximum size is {settings.MAX_UPLOAD_MB} MB.")

    try:
        file.seek(0)
        with Image.open(file) as img:
            img.verify()
            detected = img.format
    except Exception:
        raise InvalidImage("The uploaded file is not a valid image.")
    finally:
        file.seek(0)

    if detected not in ("JPEG", "PNG"):
        raise InvalidImage("Only JPG and PNG images are allowed.")
    return "image/jpeg" if detected == "JPEG" else "image/png"
