# FindLoop – Smart Lost & Found Management System

FindLoop is a beginner-friendly full-stack portfolio demo built with the supplied Stitch HTML frontend, Python FastAPI and SQLAlchemy. It supports lost/found reports, browsing and filtering, rule-based potential matches, claims and a demo admin review page.

## Technology
- Frontend: HTML, CSS, JavaScript (original Stitch screens retained)
- Backend: Python + FastAPI
- Database: SQLite locally; PostgreSQL on Render recommended for persistent online data
- ORM: SQLAlchemy

## Run locally on Windows
1. Install Python 3.10+ and ensure `py` works in Command Prompt.
2. Extract this ZIP and open the `FindLoop_Project` folder in VS Code.
3. Double-click `run.bat`, or run `run.bat` in the VS Code terminal.
4. Open http://127.0.0.1:8000
5. API docs: http://127.0.0.1:8000/docs

The first run creates a virtual environment, installs dependencies and creates `findloop.db`. Sample records are inserted only when the items table is empty.

## Deploy online using GitHub + Render + Neon

### A. Create a PostgreSQL database on Neon
1. Create a free Neon account at https://neon.tech/ and create a PostgreSQL project/database.
2. In the Neon dashboard, copy the connection string. It should begin with `postgresql://` and include its password. Keep it private.

### B. Upload this project to GitHub
1. Create a new GitHub repository, for example `findloop-lost-found`.
2. Upload the contents of this folder (the files inside `FindLoop_Project`, not the outer folder).
3. Do not upload `.env`, passwords, database credentials, or `findloop.db`.

### C. Deploy on Render
1. Create/sign in to https://render.com/ and connect your GitHub account.
2. Choose **New** → **Blueprint** and select your FindLoop GitHub repository.
3. Render detects `render.yaml` and creates the web service.
4. When asked for `DATABASE_URL`, paste the Neon connection string. Do not share it publicly.
5. Start the deployment and wait for the build to finish.
6. Render will provide a public URL similar to `https://findloop-xxxx.onrender.com`. Open it to use the app. API docs are at `<your-render-url>/docs`.

If you create a Web Service manually instead of using Blueprint, use:
- Root directory: leave blank (if the repository root contains `main.py`)
- Runtime: Python 3
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Environment variable: `DATABASE_URL` = your Neon PostgreSQL connection string

### Important deployment notes
- Render free web services may sleep after inactivity, so the first request after a quiet period can take a little time. Free-tier availability and limits can change.
- Use PostgreSQL on Neon for persistent data. The local SQLite database is for development only.
- Never commit database credentials or passwords to GitHub.
- This is currently a portfolio/demo application. It has no real user login, authentication, role-based authorization, admin password, email verification or image upload. The admin page and claim-management API are not protected. Do not publish sensitive personal data or present it as a secure production service. Add authentication and authorization before real-world public use.
- The app inserts sample reports when the database is empty.

## Main features
1. Create lost and found reports.
2. Browse and filter reports by type, category, location or keyword.
3. View potential matches using a simple rule-based score.
4. Submit claims for found items.
5. Review and approve/reject claims in the demo Admin Dashboard.
6. View dashboard statistics.

## Matching logic
The matching function compares category, item-name similarity, location and common description words. It calculates a score out of 100. This is a simple Python rule-based approach, not machine learning.

## Database tables
- `items`: lost and found reports (`item_type` is `lost` or `found`).
- `claims`: claim requests linked to found items.

## Useful API endpoints
- `GET /api/health`
- `GET /api/items` and `POST /api/items`
- `GET /api/items/{id}`, `PUT /api/items/{id}`, `DELETE /api/items/{id}`
- `GET /api/matches`
- `GET /api/claims` and `POST /api/claims`
- `PATCH /api/claims/{id}`
- `GET /api/stats`

## Project structure
```text
FindLoop_Project/
├── main.py
├── database.py
├── models.py
├── requirements.txt
├── run.bat
├── render.yaml
├── Procfile
├── README.md
├── findloop_design_system.md
└── static/
    ├── css/app.css
    ├── js/app.js
    └── pages/ (8 Stitch HTML pages)
```
