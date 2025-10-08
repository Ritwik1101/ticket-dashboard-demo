# Ticket Dashboard - Demo Submission

This repository contains a compact but functional full-stack implementation of the requested "Ticket Dashboard" assignment.

## Contents
- `backend/` - FastAPI backend (Python). Implements OTP login (demo), Projects, Tickets, Activities, WebSocket real-time updates, and Notification strategies.
- `frontend/` - React + TypeScript (Vite) frontend using Zustand for state. Minimal UI for login, project list, ticket list, super-user toggle.

## Design choices & justification

### Backend
- **Framework**: FastAPI chosen for speed of development and built-in WebSocket support.
- **Database**: SQLite for demo and portability. For production prefer PostgreSQL. Decided SQL (relational) because the domain (projects, tickets, activities) has structured relations and ACID needs; SQL makes joins & queries straightforward. Using SQLite here reduces setup friction for evaluation.
- **Realtime**: WebSocket endpoint (`/ws/{email}`) and a simple ConnectionManager to broadcast updates to active users.
- **Notifications**: Implemented Strategy pattern:
  - `WebSocketNotifier` for live UI notifications.
  - `EmailNotifier` for offline notifications (prints in demo; can be switched to a real SMTP sender).
- **Super-user toggle**: Frontend requires entering a password to enable "show user info". Backend can be extended to verify hashed super password per organization.

### Frontend
- **Framework**: React + TypeScript (Vite) for fast, modern frontend dev.
- **State**: Zustand used for lightweight global state (email, showUserInfo, activities).
- **OTP flow**: Demo OTP endpoint returns the OTP in response (and backend prints it) — easy to demo without SMTP. Swap in real SMTP in backend for production.

## How to run (local demo)
1. Backend:
   - Create venv and install requirements from `backend/requirements.txt`
   - Run: `uvicorn app.main:app --reload --port 8000`
2. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`
3. Open frontend in browser (usually http://localhost:5173)

## Notes / missing production work
- Authentication token is demo-only (not secure). Replace with JWT in production.
- OTP persistence is in-memory; replace with Redis with TTL for production.
- Email notifications are printed; configure `aiosmtplib` to send real emails.
- Use PostgreSQL + Redis (pub/sub) for horizontal scaling.

## Deliverables
This package is zipped for download. See `ticket-dashboard.zip` in this folder.

# ticket-dashboard-demo
