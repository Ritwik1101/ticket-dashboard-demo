# Notification system with Strategy pattern for transport
from abc import ABC, abstractmethod
from typing import List
import asyncio

class Notifier(ABC):
    @abstractmethod
    async def notify(self, recipients: List[str], subject: str, message: str):
        pass

class WebSocketNotifier(Notifier):
    def __init__(self, manager):
        self.manager = manager

    async def notify(self, recipients, subject, message):
        # manager broadcasts to active websocket connections
        await self.manager.broadcast({'type':'ws', 'subject': subject, 'message': message})

class EmailNotifier(Notifier):
    def __init__(self, smtp_client=None):
        self.smtp = smtp_client

    async def notify(self, recipients, subject, message):
        # For demo, just print. In production use aiosmtplib to send actual mail.
        for r in recipients:
            print(f"[EMAIL] To: {r} Subject: {subject} Message: {message}")
            await asyncio.sleep(0)  # yield
