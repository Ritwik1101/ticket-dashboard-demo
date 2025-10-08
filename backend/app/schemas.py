from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserIn(BaseModel):
    email: EmailStr

class UserOut(BaseModel):
    id: int
    email: EmailStr
    is_super: bool

    class Config:
        orm_mode = True

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None

class ProjectOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    class Config:
        orm_mode = True

class TicketCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: Optional[str] = "todo"
    order: Optional[int] = 0

class TicketOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    order: int
    created_by: Optional[str]
    updated_by: Optional[str]
    updated_at: datetime

    class Config:
        orm_mode = True

class ActivityOut(BaseModel):
    id: int
    message: str
    created_at: datetime
    user_email: Optional[str]
    class Config:
        orm_mode = True
