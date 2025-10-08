# Backend (FastAPI) - Ticket Dashboard (Demo)

## Quick start (development)

1. Create a virtualenv, install requirements:
   ```
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. Run:
   ```
   uvicorn app.main:app --reload --port 8000
   ```

## Features implemented
- Email OTP (demo returns OTP in response; integrate SMTP in auth.request_otp to send real emails).
- Projects, Tickets, Activities (SQLite).
- WebSocket manager for real-time updates.
- Notification strategy classes (WebSocketNotifier, EmailNotifier).

Design note: For demo speed we used SQLite; for production choose PostgreSQL + Redis pub/sub.
