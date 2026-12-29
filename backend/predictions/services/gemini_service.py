"""Leaf analysis service layer.

The views never talk to Gemini directly: they call analyze_leaf(), which returns a
clean, validated dict. With USE_MOCK_AI=True (default) a deterministic sample result is
returned, so the whole backend can be tested offline and without API quota.

Returned dict keys:
    condition (str), crop_name (str|None), is_healthy (bool), confidence (float 0-100),
    uncertain (bool), care_guidance (str), prevention (str), source ("gemini"|"mock"),
    raw (dict - the parsed AI reply, stored for audit/debugging)
"""
import hashlib
import json
import logging
import re

from django.conf import settings

from core.exceptions import AIServiceError, InvalidImage

logger = logging.getLogger(__name__)

PROMPT_TEMPLATE = """You are an assistant for a crop-leaf screening tool used by farmers and agricultural students.
Look at the attached photo and reply with ONE JSON object only (no markdown, no extra text) with exactly these keys:
{{
  "is_leaf_image": true or false,   // false if the photo does not clearly show a plant leaf
  "crop": string or null,           // the crop you believe it is
  "condition": string,              // disease name, or "Healthy <Crop> Leaf"
  "is_healthy": true or false,
  "confidence": number from 0 to 100,
  "uncertain": true or false,       // true if the photo is blurry/partial or you are unsure
  "prevention": string,             // 1-3 short sentences
  "care_guidance": string           // 1-3 short sentences, no pesticide doses
}}
Rules: be honest about uncertainty, never invent a diagnosis, and keep advice general.
{crop_line}{known_line}"""

# Deterministic sample results for offline testing (picked from a hash of the image bytes).
MOCK_RESULTS = [
    {"crop": "Tomato", "condition": "Tomato Early Blight", "is_healthy": False, "confidence": 78.5, "uncertain": False,
     "prevention": "Rotate crops, space plants for airflow and avoid wetting leaves when watering.",
     "care_guidance": "Remove badly affected lower leaves and keep the area free of plant debris."},
    {"crop": "Potato", "condition": "Potato Late Blight", "is_healthy": False, "confidence": 64.0, "uncertain": False,
     "prevention": "Use healthy seed tubers and avoid long periods of leaf wetness.",
     "care_guidance": "Remove and destroy affected plants and ask a local extension officer about treatment."},
    {"crop": "Tomato", "condition": "Healthy Tomato Leaf", "is_healthy": True, "confidence": 91.0, "uncertain": False,
     "prevention": "Keep monitoring leaves weekly and water at the base of the plant.",
     "care_guidance": "No disease signs detected. Continue normal care."},
    {"crop": "Rice", "condition": "Rice Blast", "is_healthy": False, "confidence": 42.0, "uncertain": True,
     "prevention": "Avoid excess nitrogen fertiliser and use resistant varieties where available.",
     "care_guidance": "Result is uncertain. Retake a clearer photo and consult an agricultural expert."},
]


def analyze_leaf(image_bytes, mime_type, crop_hint=None, known_conditions=None):
    if settings.USE_MOCK_AI:
        return _mock_analysis(image_bytes, crop_hint)
    return _gemini_analysis(image_bytes, mime_type, crop_hint, known_conditions or [])


def _mock_analysis(image_bytes, crop_hint):
    candidates = [m for m in MOCK_RESULTS if crop_hint and m["crop"].lower() == crop_hint.lower()] or MOCK_RESULTS
    pick = candidates[hashlib.sha256(image_bytes).digest()[0] % len(candidates)]
    return {
        "condition": pick["condition"], "crop_name": pick["crop"], "is_healthy": pick["is_healthy"],
        "confidence": pick["confidence"], "uncertain": pick["uncertain"],
        "care_guidance": pick["care_guidance"], "prevention": pick["prevention"],
        "source": "mock", "raw": {"mock": True, **pick},
    }


def _gemini_analysis(image_bytes, mime_type, crop_hint, known_conditions):
    if not settings.GEMINI_API_KEY:
        raise AIServiceError("AI service is not configured (GEMINI_API_KEY is missing).")

    crop_line = f"The user says the crop is: {crop_hint}.\n" if crop_hint else ""
    known_line = (
        "If one of these known conditions fits, use its exact name: " + "; ".join(known_conditions) + ".\n"
        if known_conditions else ""
    )
    prompt = PROMPT_TEMPLATE.format(crop_line=crop_line, known_line=known_line)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(
            api_key=settings.GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=settings.GEMINI_TIMEOUT_SECONDS * 1000),
        )
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[types.Part.from_bytes(data=image_bytes, mime_type=mime_type), prompt],
            config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0.2),
        )
        text = response.text or ""
    except Exception:
        logger.exception("Gemini request failed")
        raise AIServiceError()

    return _normalise(_parse_json(text))


def _parse_json(text):
    cleaned = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.MULTILINE).strip()
    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError:
        start, end = cleaned.find("{"), cleaned.rfind("}")
        try:
            data = json.loads(cleaned[start:end + 1]) if start != -1 and end > start else None
        except json.JSONDecodeError:
            data = None
    if not isinstance(data, dict):
        logger.error("Gemini returned unparseable output: %.200s", text)
        raise AIServiceError("The AI service returned an unreadable response.")
    return data


def _normalise(data):
    if data.get("is_leaf_image") is False:
        raise InvalidImage("The image does not appear to show a crop leaf. Upload a clear photo of a single leaf.")

    condition = str(data.get("condition") or "").strip()
    if not condition:
        raise AIServiceError("The AI service returned an incomplete response.")

    try:
        confidence = max(0.0, min(100.0, float(data.get("confidence"))))
        uncertain = bool(data.get("uncertain", False))
    except (TypeError, ValueError):
        confidence, uncertain = 0.0, True  # missing/invalid confidence -> treated as low confidence

    return {
        "condition": condition[:200],
        "crop_name": (str(data["crop"]).strip() if data.get("crop") else None),
        "is_healthy": bool(data.get("is_healthy", False)),
        "confidence": round(confidence, 2),
        "uncertain": uncertain,
        "care_guidance": str(data.get("care_guidance") or "").strip(),
        "prevention": str(data.get("prevention") or "").strip(),
        "source": "gemini",
        "raw": data,
    }
