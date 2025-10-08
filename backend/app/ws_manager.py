# Simple WebSocket connection manager
from typing import Dict, List
from fastapi import WebSocket
import json

class ConnectionManager:
    def __init__(self):
        self.active: Dict[str, List[WebSocket]] = {}

    async def connect(self, email: str, websocket: WebSocket):
        await websocket.accept()
        conns = self.active.get(email, [])
        conns.append(websocket)
        self.active[email] = conns

    def disconnect(self, email: str, websocket: WebSocket):
        conns = self.active.get(email, [])
        if websocket in conns:
            conns.remove(websocket)
        if not conns:
            self.active.pop(email, None)

    async def send_personal(self, websocket: WebSocket, message: dict):
        await websocket.send_json(message)

    async def broadcast(self, message: dict):
        # send to all connections
        for conns in list(self.active.values()):
            for ws in list(conns):
                try:
                    await ws.send_json(message)
                except:
                    pass
