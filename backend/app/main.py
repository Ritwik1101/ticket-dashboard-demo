from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from . import models, schemas
from .database import engine, SessionLocal
from .auth import router as auth_router, get_db
from .ws_manager import ConnectionManager
from .notifications import WebSocketNotifier, EmailNotifier
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn
import os
import datetime

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Ticket Dashboard - Demo Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

manager = ConnectionManager()
ws_notifier = WebSocketNotifier(manager)
email_notifier = EmailNotifier()

# ----- Simple APIs for projects/tickets/activities -----
@app.get('/projects', response_model=list[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).all()

@app.post('/projects', response_model=schemas.ProjectOut)
def create_project(payload: schemas.ProjectCreate, db: Session = Depends(get_db)):
    p = models.Project(name=payload.name, description=payload.description)
    db.add(p); db.commit(); db.refresh(p)
    return p

@app.get('/projects/{project_id}/tickets', response_model=list[schemas.TicketOut])
def list_tickets(project_id: int, db: Session = Depends(get_db)):
    return db.query(models.Ticket).filter(models.Ticket.project_id==project_id).order_by(models.Ticket.order).all()
@app.post('/projects/{project_id}/tickets', response_model=schemas.TicketOut)
async def create_ticket(project_id: int, payload: schemas.TicketCreate, db: Session = Depends(get_db)):
    t = models.Ticket(
        title=payload.title,
        description=payload.description or "",
        status=payload.status,
        order=payload.order,
        project_id=project_id
    )
    db.add(t)
    db.commit()
    db.refresh(t)

    # activity
    act = models.Activity(message=f"Ticket created: {t.title}", user_email=t.created_by)
    db.add(act)
    db.commit()

    # notify active users asynchronously
    import asyncio
    asyncio.create_task(ws_notifier.notify([], "ticket_created", t.title))

    return t


@app.put('/tickets/{ticket_id}', response_model=schemas.TicketOut)
async def update_ticket(ticket_id: int, payload: schemas.TicketCreate, db: Session = Depends(get_db)):
    t = db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()
    if not t:
        raise HTTPException(404, "Ticket not found")

    t.title = payload.title
    t.description = payload.description or t.description
    t.status = payload.status or t.status
    t.updated_at = datetime.datetime.utcnow()

    db.add(t)
    db.commit()
    db.refresh(t)

    act = models.Activity(message=f"Ticket updated: {t.title}", user_email=t.updated_by)
    db.add(act)
    db.commit()

    import asyncio
    asyncio.create_task(ws_notifier.notify([], "ticket_updated", t.title))

    return t


@app.get('/activities', response_model=list[schemas.ActivityOut])
def get_activities(db: Session = Depends(get_db)):
    return db.query(models.Activity).order_by(models.Activity.created_at.desc()).limit(50).all()

# ----- WebSocket for real-time -----
@app.websocket('/ws/{email}')
async def websocket_endpoint(websocket: WebSocket, email: str):
    await manager.connect(email, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            # echo or handle commands
            await manager.send_personal(websocket, {"type":"pong","received":data})
    except WebSocketDisconnect:
        manager.disconnect(email, websocket)

if __name__ == '__main__':
    uvicorn.run(app, host='0.0.0.0', port=8000)
