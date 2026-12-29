<div align="center">

# AgriDoctor AI

**AI-Based Crop Disease Detection & First-Level Screening System**

*Developed by Team CSE4104-7A-T08 · CSE4104 Software Development III (Section 7A) · Northern University of Business and Technology Khulna (NUBTK)*

![React](https://img.shields.io/badge/Frontend-React_%7C_Vite_%7C_Tailwind-61DAFB?style=flat-square&logo=react&logoColor=black)
![Django](https://img.shields.io/badge/Backend-Django_REST_Framework-092E20?style=flat-square&logo=django&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Google_Gemini_API-4285F4?style=flat-square&logo=google&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-black?style=flat-square&logo=jsonwebtokens&logoColor=white)

> **Disclaimer:** AgriDoctor AI is a preliminary screening tool and does **not** replace an agricultural expert or laboratory diagnosis. Every result displayed in the application carries this notice.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Reference](#-api-reference) • [Testing](#-testing) • [Team](#-team)

</div>

---

## About

AgriDoctor AI is a full-stack web application designed for farmers, growers, and agricultural students. Users upload a photo of a crop leaf (Tomato, Potato, or Rice) and receive an AI-powered screening containing the likely condition, a confidence score and level, low-confidence warnings when results are uncertain, and actionable prevention and care guidance.

---

## ✨ Features

| Category | Capabilities |
| :--- | :--- |
| **AI Leaf Screening** | Upload JPG/PNG leaf photos (up to 5 MB) with live previews. Get predicted conditions, confidence scores (`high` / `medium` / `low`), and uncertainty warnings. |
| **Care & Crop Library** | Browse supported crops (**Tomato**, **Potato**, **Rice**), view common diseases, symptoms, prevention tips, and stored care guidance. |
| **Dashboard & History** | Track total analyses, low-confidence counts, latest results, and recent scans. Inspect past details or delete records with confirmation dialogs. |
| **Auth & Profile** | Secure registration, login, logout, and profile editing backed by JWT with automatic access token refresh and protected routes. |
| **UX & Engineering** | Client/server-side form validation, field-level errors, responsive desktop/tablet/mobile layout, loading states, empty states, notifications, and Django Admin. |
| **Mock AI Mode** | Built-in `USE_MOCK_AI` toggle to demo the entire workflow without an active Gemini API key. |

---

## 🛠 Tech Stack

* **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
* **Backend:** Django, Django REST Framework, JWT Authentication
* **Database:** SQLite
* **AI Engine:** Google Gemini API *(with built-in mock fallback)*
* **Tooling:** Git, GitHub, Postman, VS Code

---

## 🏗 Architecture

```text
Browser (React SPA · http://localhost:5173)
   │
   │  HTTP/HTTPS + JWT Bearer Token (Axios)
   ▼
Django REST API ([http://127.0.0.1:8000](http://127.0.0.1:8000))
   ├──► SQLite Database   (Users, Crops, Diseases, Predictions)
   └──► Google Gemini API (or Mock AI Mode)
```

**Request Flow:**
1. User logs in and receives an **access token** (30 min) and **refresh token** (7 days).
2. Axios attaches the Bearer token to every protected request and automatically refreshes expired access tokens.
3. Uploaded leaf images are validated by the backend, analyzed by Gemini (or mock mode), matched to a stored disease record, saved to SQLite, and returned with care guidance.
4. Only login tokens are stored in browser local storage.

---

## 📂 Project Structure

```text
AgriDoctor-AI/
├── backend/              # Django REST API
│   ├── config/           # Project settings & root URLs
│   └── ...               # Apps: auth, crops/diseases, predictions
├── frontend/             # React SPA
│   └── src/
│       ├── api/          # Axios client & API modules (auth, crops, predictions)
│       ├── context/      # AuthContext (login state)
│       ├── components/   # Shared & result components
│       ├── pages/        # Route-level page components
│       └── utils/        # Token storage, validators, formatters
├── database/             # Database design files & seed data
├── documentation/        # Reports, test results & Postman collection
├── screenshots/          # Application screenshots
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
* Python 3 & `pip`
* Node.js (current LTS) & `npm`
* Git
* *(Optional)* Google Gemini API key — without it, the app runs in Mock AI mode.

### 1. Clone the repository
```bash
git clone <repository-url>
cd AgriDoctor-AI
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
copy .env.example .env

# macOS / Linux
source venv/bin/activate
cp .env.example .env

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
> The API runs at `http://127.0.0.1:8000`. Visiting the root URL in a browser returns a 404—this is expected since routes live under `/api/...` and `/admin/`.

**Optional (Admin Panel):**
```bash
python manage.py createsuperuser
# Then visit [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)
```

### 3. Frontend Setup
Open a second terminal (keep the backend running):
```bash
cd frontend
npm install

# Windows
copy .env.example .env
# macOS / Linux
cp .env.example .env

npm run dev
```
Open **`http://localhost:5173`** *(use `localhost`, not `127.0.0.1`, to match backend CORS settings)*.

**Production Build:**
```bash
cd frontend
npm run build
```

---

## 🔐 Environment Variables

Both `backend/` and `frontend/` include a safe-to-commit `.env.example`. Copy it to `.env` and **never commit `.env` files**.

| File | Variable | Purpose / Example |
| :--- | :--- | :--- |
| `backend/.env` | `USE_MOCK_AI` | `True` for canned demo results; `False` to call Google Gemini. |
| `backend/.env` | Gemini API Key | Required only when `USE_MOCK_AI=False` (see `backend/.env.example` for exact key name). |
| `backend/.env` | Other settings | Secret key, debug mode, and project settings listed in `backend/.env.example`. |
| `frontend/.env` | `VITE_API_BASE_URL` | Backend base URL — e.g. `http://127.0.0.1:8000` |

> **Mock Mode Note:** When `USE_MOCK_AI=True`, the backend ignores image content, returns demo results, and flags each response with a `"Demo mode (mock AI)"` tag. Real Gemini calls can take up to ~30 seconds.

---

## 🧭 Frontend Routes

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Home page with overview and disclaimer |
| `/login` | Guest only | User login |
| `/register` | Guest only | Account registration |
| `/dashboard` | Auth required | Stats overview, latest result, and recent analyses |
| `/analyze` | Auth required | Leaf photo upload and AI screening result |
| `/history` | Auth required | Past analyses, detail view, and delete |
| `/crops` | Auth required | Supported crops list |
| `/crops/:id` | Auth required | Crop details with expandable disease info |
| `/profile` | Auth required | View and edit user profile |
| `*` | Public | 404 Not Found page |

---

## 📡 API Reference

**Base URL:** `http://127.0.0.1:8000`  
All endpoints start with `/api/` and **must end with a trailing slash (`/`)**.

* Success envelope: `{"success": true, "data": ...}`
* Error envelope: `{"success": false, "error": {"code": "...", "message": "..."}}`

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register/` | No | Create account (`farmer` or `student` role) |
| `POST` | `/api/auth/login/` | No | Authenticate with email/username; returns tokens |
| `POST` | `/api/auth/token/refresh/` | No | Issue a new access token |
| `POST` | `/api/auth/logout/` | Yes | End session on server |
| `GET` | `/api/auth/profile/` | Yes | Fetch current user profile |
| `PUT` | `/api/auth/profile/` | Yes | Update full name and/or email |
| `GET` | `/api/crops/` | Yes | List supported crops |
| `GET` | `/api/crops/{id}/` | Yes | Get crop details |
| `GET` | `/api/diseases/` | Yes | List diseases (supports `?crop={id}`) |
| `GET` | `/api/diseases/{id}/` | Yes | Get disease details |
| `POST` | `/api/predictions/analyze/` | Yes | Upload image (`multipart/form-data`: `image`, optional `crop`) |
| `GET` | `/api/predictions/` | Yes | List current user's predictions (newest first) |
| `GET` | `/api/predictions/{id}/` | Yes | Fetch a single prediction |
| `DELETE` | `/api/predictions/{id}/` | Yes | Delete a prediction (`204 No Content`) |

<details>
<summary><b>Example Prediction Response & Error Codes</b></summary>

```json
{
  "id": 12,
  "crop": { "id": 1, "name": "Tomato" },
  "disease": { "id": 1, "name": "Tomato Early Blight" },
  "image": "[http://127.0.0.1:8000/media/leaf_images/2026/12/example.png](http://127.0.0.1:8000/media/leaf_images/2026/12/example.png)",
  "predicted_condition": "Tomato Early Blight",
  "confidence_score": 78.5,
  "confidence_level": "high",
  "low_confidence_warning": false,
  "warning_message": null,
  "care_guidance": "Remove affected leaves and ...",
  "ai_source": "gemini",
  "created_at": "2026-12-07T10:42:11Z",
  "disclaimer": "Preliminary screening only. Consult an agricultural expert."
}
```

| Code | HTTP | Meaning |
| :--- | :---: | :--- |
| `validation_error` | `400` | Missing or invalid input (field messages in `details`) |
| `invalid_image` | `400` | Wrong file type, > 5 MB, corrupt, or not a leaf |
| `authentication_failed` | `401` | Wrong login credentials |
| `not_authenticated` | `401` | Missing, invalid, or expired token |
| `permission_denied` | `403` | Action not allowed |
| `not_found` | `404` | Record not found (or owned by another user) |
| `ai_service_error` | `502` | AI service failed; user can retry |
| `server_error` | `500` | Unexpected server error |

A Postman collection covering all endpoints is available in `documentation/postman/`.

</details>

---

## 🧪 Testing

All 17 manual end-to-end tests passed, alongside Postman API verification (test artifacts live in `documentation/`).

<details>
<summary><b>View Full Test Checklist (F01 – F17)</b></summary>

| ID | Test Case | Status |
| :--- | :--- | :---: |
| F01 | Register with valid data | ✅ |
| F02 | Register with invalid data blocked client-side | ✅ |
| F03 | Duplicate username/email displays server error under field | ✅ |
| F04 | Login success | ✅ |
| F05 | Wrong password shows error | ✅ |
| F06 | Protected page while logged out redirects to login | ✅ |
| F07 | Dashboard data loads from API | ✅ |
| F08 | Valid leaf analysis displays result | ✅ |
| F09 | Non-image or oversized file blocked with message | ✅ |
| F10 | Low-confidence result shows warning | ✅ |
| F11 | History displays records and empty state | ✅ |
| F12 | Delete prompts confirmation, then removes record | ✅ |
| F13 | Profile update works and navbar name updates | ✅ |
| F14 | Logout clears saved login data | ✅ |
| F15 | Expired token refreshes automatically | ✅ |
| F16 | Mobile layout renders without horizontal scrolling | ✅ |
| F17 | Stopped backend displays a friendly error message | ✅ |

</details>

---

## 🔧 Troubleshooting

<details>
<summary><b>Common issues and fixes</b></summary>

| Problem | Fix |
| :--- | :--- |
| `http://localhost:5173` won't open | Run `npm run dev` inside `frontend/` in its own terminal and leave it open. |
| Backend root shows "page not found" | Expected. Access `/api/...` or `/admin/` instead. |
| Network / CORS errors | Open the app at `http://localhost:5173` (not `127.0.0.1:5173`) and confirm the backend is running. |
| "Port 5173 is already in use" | Stop the existing frontend process with `Ctrl+C`. |
| `POST` request returns server error | Verify the endpoint URL ends with a trailing slash (`/`). |
| `npm` blocked in PowerShell | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` or use Command Prompt. |
| Analysis feels slow | Live Gemini calls take up to ~30s. Set `USE_MOCK_AI=True` for fast demos. |
| Frontend cannot reach backend | Verify `VITE_API_BASE_URL` in `frontend/.env` and restart `npm run dev`. |

</details>

---

## 🚧 Limitations & Roadmap

**Current Limitations**
* Supports **Tomato**, **Potato**, and **Rice** only.
* JWT tokens are stored in browser `localStorage` (production deployments should use `httpOnly` cookies).
* Results are preliminary screenings and may be inaccurate.

**Planned Improvements**
* [ ] English & Bangla language toggle
* [ ] Direct mobile camera capture
* [ ] Search and filter in history and crops
* [ ] Print / download screening reports
* [ ] Expanded crop & disease catalog
* [ ] Cloud / online deployment

---

## 👥 Team

**Team CSE4104-7A-T08** · Course: `CSE4104 Software Development III` (Section 7A)  
**Instructor:** Md. Riaz Mahmud · **University:** Northern University of Business and Technology Khulna (NUBTK)

| Name | Student ID | Role |
| :--- | :--- | :--- |
| **Raju Gain** | `11230321507` | Team Leader & AI Integration Lead |
| **Md Rabiul Islam** | `11230321528` | Backend Developer |
| **Sohag Mondal** | `11230321223` | Frontend Developer |
| **Sayed Akib Osman** | `11220320974` | Database Manager & Testing Lead |

---

<div align="center">
<sub>Academic project developed for coursework at NUBTK.</sub>
</div>
