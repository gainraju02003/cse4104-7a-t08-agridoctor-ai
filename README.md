## Frontend

The frontend is a single-page web app built with React, Vite, Tailwind CSS, React Router and Axios. It connects to the Django REST API of this project.

### Features

- Register, log in and log out with JWT, with automatic token refresh
- Protected pages that redirect to the login page when the user is not logged in
- Leaf image upload with preview and validation (JPG or PNG, maximum 5 MB)
- AI analysis result with confidence level, low-confidence warning, care guidance and disclaimer
- Prediction history with a details view and delete confirmation
- Crop and disease guidance pages
- Profile page with editable name and email
- Loading, success, error and empty states, and a responsive layout for desktop, tablet and mobile

### Requirements

- Node.js (current LTS release) and npm
- The backend running locally (see the backend section above)

### Setup and run

1. Start the backend first: open a terminal in `backend/`, activate the virtual environment and run:

   ```
   python manage.py runserver
   ```

2. Open a second terminal and set up the frontend:

   ```
   cd frontend
   npm install
   copy .env.example .env
   npm run dev
   ```

3. Open `http://localhost:5173` in the browser.

The `.env` file holds the backend address:

```
VITE_API_BASE_URL=http://127.0.0.1:8000
```

To create a production build, run `npm run build`.

### Pages

| Route | Access | Page |
|---|---|---|
| `/` | Public | Home |
| `/login`, `/register` | Logged-out users only | Login, Register |
| `/dashboard` | Logged in | Statistics and recent analyses |
| `/analyze` | Logged in | Upload a leaf and see the AI result |
| `/history` | Logged in | Past analyses, details and delete |
| `/crops`, `/crops/:id` | Logged in | Crops and their diseases |
| `/profile` | Logged in | View and edit profile |
| any other URL | Public | Not found page |

### Folder structure

```
frontend/src/
  api/         Axios client and API modules (auth, crops, predictions)
  context/     AuthContext (login state)
  components/  Shared and result components
  pages/       One file per page
  utils/       Token storage, validators, formatters
```

### Notes

- AgriDoctor AI is a first-level screening tool. It does not replace an agricultural expert.
- Login tokens are stored in the browser's `localStorage`. This is acceptable for a prototype, but a production system should use an httpOnly cookie.