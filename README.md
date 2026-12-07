# AgriDoctor AI — AI-Based Crop Disease Detection System

AgriDoctor AI is a web-based preliminary crop leaf disease screening system designed to help farmers, small-scale growers, and agricultural students identify potential leaf conditions from uploaded photographs. Built for **CSE4104 (Software Development III)** at **Northern University of Business and Technology, Khulna (NUBTK)**, the platform returns a predicted condition, confidence indicator, low-confidence uncertainty warning, and general care guidance while clearly serving as a first-level screening prototype rather than a replacement for an agricultural expert or laboratory diagnosis.

---

## Course & Team Information

* **Institution:** Northern University of Business and Technology, Khulna (NUBTK)
* **Course:** CSE4104 — Software Development III
* **Section:** 7A
* **Course Instructor:** Md. Riaz Mahmud, Assistant Professor (Department of Computer Science and Engineering)
* **Team Name:** CSE4104-7A-T08
* **Repository:** `https://github.com/<username>/cse4104-7a-t08-agridoctor-ai`

| No. | Full Name | Student ID | Role |
| :--- | :--- | :--- | :--- |
| 1 | Raju Gain | 11230321507 | Team Leader and AI Integration Lead |
| 2 | Md Rabiul Islam | 11230321528 | Backend Developer |
| 3 | Sohag Mondal | 11230321223 | Frontend Developer |
| 4 | Sayed Akib Osman | 11220320974 | Database Manager and Testing Lead |

---

## Tech Stack

* **Frontend:** React.js (deployed on Vercel)
* **Backend:** Python, Django / Django REST Framework (deployed on Render)
* **Database:** PostgreSQL (hosted on Supabase)
* **AI Vision:** Gemini API (`google-genai`) for leaf image analysis and structured JSON output
* **Authentication:** Token / JWT authentication with secure password hashing
* **Tools & Workflow:** Git, GitHub, Postman, VS Code, Figma

---

## Project Structure

```text
cse4104-7a-t08-agridoctor-ai/
├── backend/                # Django project, apps, API endpoints, database models, AI service
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/               # React application (upload UI, results view, disease info, history)
│   ├── package.json
│   └── .env.example
├── database/               # Schema notes, ER diagrams, seed/reference scripts
├── documentation/          # Proposals, SRS, progress reports, architecture & API docs
├── postman/                # Exported Postman API collection & environment files
└── README.md
