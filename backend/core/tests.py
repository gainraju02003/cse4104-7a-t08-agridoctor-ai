"""API tests T01-T17 (same IDs as the Backend Progress Report, Section 8).

Run with:  python manage.py test -v 2
Uses the mock AI service and a temporary media folder, so no Gemini key is needed.
"""
import shutil
import tempfile
from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from PIL import Image
from rest_framework.test import APITestCase

TEMP_MEDIA = tempfile.mkdtemp()
PASSWORD = "StrongPass#2026"


def make_image(fmt="PNG", name="leaf.png", size=(64, 64), color=(30, 140, 60)):
    buffer = BytesIO()
    Image.new("RGB", size, color).save(buffer, format=fmt)
    return SimpleUploadedFile(name, buffer.getvalue(), content_type=f"image/{fmt.lower()}")


@override_settings(USE_MOCK_AI=True, MEDIA_ROOT=TEMP_MEDIA)
class AgriDoctorAPITests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEMP_MEDIA, ignore_errors=True)

    def setUp(self):
        call_command("seed_data", verbosity=0)

    # ---------- helpers
    def register(self, username="raju", email="raju@example.com", password=PASSWORD):
        return self.client.post("/api/auth/register/", {
            "username": username, "email": email, "full_name": "Raju Gain", "role": "farmer", "password": password,
        }, format="json")

    def login(self, username="raju", password=PASSWORD):
        return self.client.post("/api/auth/login/", {"username": username, "password": password}, format="json")

    def auth(self, username="raju", email="raju@example.com"):
        self.register(username, email)
        data = self.login(username).json()["data"]
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + data["access"])
        return data

    def analyze(self, **kwargs):
        return self.client.post("/api/predictions/analyze/", {"image": make_image(**kwargs)}, format="multipart")

    # ---------- auth
    def test_T01_register_valid(self):
        r = self.register()
        self.assertEqual(r.status_code, 201)
        body = r.json()
        self.assertTrue(body["success"])
        self.assertNotIn("password", body["data"])

    def test_T02_register_duplicate_email(self):
        self.register()
        r = self.register(username="other", email="RAJU@example.com")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.json()["error"]["code"], "validation_error")

    def test_T03_register_weak_password(self):
        r = self.register(password="123")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.json()["error"]["code"], "validation_error")

    def test_T04_login_correct(self):
        self.register()
        r = self.login()
        self.assertEqual(r.status_code, 200)
        data = r.json()["data"]
        self.assertIn("access", data)
        self.assertIn("refresh", data)

    def test_T05_login_wrong_password(self):
        self.register()
        r = self.login(password="WrongPass#999")
        self.assertEqual(r.status_code, 401)
        self.assertEqual(r.json()["error"]["code"], "authentication_failed")

    def test_T06_profile_with_token(self):
        self.auth()
        r = self.client.get("/api/auth/profile/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["data"]["username"], "raju")

    def test_T07_profile_without_token(self):
        r = self.client.get("/api/auth/profile/")
        self.assertEqual(r.status_code, 401)
        self.assertEqual(r.json()["error"]["code"], "not_authenticated")

    def test_T08_profile_update(self):
        self.auth()
        r = self.client.put("/api/auth/profile/", {"full_name": "Raju G.", "email": "raju.new@example.com"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["data"]["full_name"], "Raju G.")

    # ---------- crops / diseases
    def test_T09_crops_and_diseases(self):
        self.auth()
        crops = self.client.get("/api/crops/")
        diseases = self.client.get("/api/diseases/?crop=1")
        self.assertEqual(crops.status_code, 200)
        self.assertEqual(diseases.status_code, 200)
        self.assertEqual(len(crops.json()["data"]), 3)
        self.assertGreater(len(diseases.json()["data"]), 0)

    # ---------- predictions
    def test_T10_analyze_valid_image(self):
        self.auth()
        r = self.analyze()
        self.assertEqual(r.status_code, 201)
        data = r.json()["data"]
        self.assertIn("predicted_condition", data)
        self.assertIn("low_confidence_warning", data)
        self.assertEqual(data["ai_source"], "mock")

    def test_T11_analyze_unsupported_type(self):
        self.auth()
        txt = SimpleUploadedFile("notes.txt", b"not an image", content_type="text/plain")
        r1 = self.client.post("/api/predictions/analyze/", {"image": txt}, format="multipart")
        r2 = self.analyze(fmt="GIF", name="leaf.gif")
        fake = SimpleUploadedFile("fake.jpg", b"this is not really a jpg", content_type="image/jpeg")
        r3 = self.client.post("/api/predictions/analyze/", {"image": fake}, format="multipart")
        for r in (r1, r2, r3):
            self.assertEqual(r.status_code, 400)
            self.assertEqual(r.json()["error"]["code"], "invalid_image")

    def test_T12_analyze_too_large(self):
        self.auth()
        big = SimpleUploadedFile("big.png", b"0" * (5 * 1024 * 1024 + 1), content_type="image/png")
        r = self.client.post("/api/predictions/analyze/", {"image": big}, format="multipart")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.json()["error"]["code"], "invalid_image")

    def test_T13_analyze_no_file(self):
        self.auth()
        r = self.client.post("/api/predictions/analyze/", {}, format="multipart")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.json()["error"]["code"], "validation_error")

    def test_T14_history_only_own(self):
        self.auth("raju", "raju@example.com")
        self.analyze()
        self.auth("akib", "akib@example.com")  # second user
        self.analyze()
        self.analyze()
        r = self.client.get("/api/predictions/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.json()["data"]), 2)

    def test_T15_delete_own(self):
        self.auth()
        pid = self.analyze().json()["data"]["id"]
        r = self.client.delete(f"/api/predictions/{pid}/")
        self.assertEqual(r.status_code, 204)
        self.assertEqual(self.client.get(f"/api/predictions/{pid}/").status_code, 404)

    def test_T16_delete_other_users_prediction(self):
        self.auth("raju", "raju@example.com")
        pid = self.analyze().json()["data"]["id"]
        self.auth("akib", "akib@example.com")
        r = self.client.delete(f"/api/predictions/{pid}/")
        self.assertEqual(r.status_code, 404)
        self.assertEqual(r.json()["error"]["code"], "not_found")

    def test_T17_logout_then_reuse_refresh(self):
        tokens = self.auth()
        out = self.client.post("/api/auth/logout/", {"refresh": tokens["refresh"]}, format="json")
        self.assertEqual(out.status_code, 200)
        again = self.client.post("/api/auth/token/refresh/", {"refresh": tokens["refresh"]}, format="json")
        self.assertEqual(again.status_code, 401)

    # ---------- extra safety checks (not in the report table)
    def test_extra_admin_role_cannot_self_register(self):
        r = self.client.post("/api/auth/register/", {
            "username": "sneaky", "email": "s@example.com", "full_name": "S", "role": "admin", "password": PASSWORD,
        }, format="json")
        self.assertEqual(r.status_code, 400)

    def test_extra_malformed_json_does_not_crash(self):
        r = self.client.post("/api/auth/login/", "{bad json", content_type="application/json")
        self.assertEqual(r.status_code, 400)
        self.assertFalse(r.json()["success"])

    def test_extra_low_confidence_flag(self):
        self.auth()
        flags = set()
        for shade in range(40):  # different images hit different mock results
            r = self.analyze(color=(shade * 6, 120, 40))
            flags.add(r.json()["data"]["low_confidence_warning"])
        self.assertIn(True, flags)
