# How to run (Windows PowerShell)

Needs Python and Node.js 18+. Start in this folder.

## Terminal 1: backend
    cd backend
    python -m venv venv
    Set-ExecutionPolicy -Scope Process RemoteSigned
    venv\Scripts\activate
    pip install -r requirements.txt
    python run.py

Look for "Database tables created".
Check the database at http://localhost:5000/api/health/db-check

## Terminal 2: frontend
    cd frontend
    npm install
    npm run dev

Students: http://localhost:5173
Admin:    http://localhost:5173/admin-login

The admin username and password are in backend/.env (ADMIN_USERNAME, ADMIN_PASSWORD).
Restart the backend after changing them.
