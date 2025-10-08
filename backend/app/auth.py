from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from .models import User
from .database import SessionLocal
from sqlalchemy.orm import Session
import random
import time
import hashlib
from passlib.context import CryptContext

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter(prefix="/auth", tags=["auth"])

# Very simple in-memory OTP store for demo. In production, use Redis with expiry.
_OTP_STORE = {}

class OTPRequest(BaseModel):
    email: EmailStr

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/request-otp")
def request_otp(payload: OTPRequest, db: Session = Depends(get_db)):
    email = payload.email
    otp = "%06d" % random.randint(0, 999999)
    # store with timestamp
    _OTP_STORE[email] = {"otp": otp, "ts": time.time()}
    # In production send email. Here we return for demo.
    print(f"[DEMO OTP] {email} -> {otp}")
    # create user if doesn't exist
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(email=email, is_super=False)
        db.add(user); db.commit(); db.refresh(user)
    return {"detail": "OTP generated (for demo returned)", "otp": otp}

class VerifyOTP(BaseModel):
    email: EmailStr
    otp: str

@router.post("/verify")
def verify(payload: VerifyOTP, db: Session = Depends(get_db)):
    rec = _OTP_STORE.get(payload.email)
    if not rec or rec.get("otp") != payload.otp:
        raise HTTPException(400, "Invalid OTP")
    # simple token (not secure) for demo
    token = hashlib.sha256(f"{payload.email}:{rec['otp']}".encode()).hexdigest()
    return {"access_token": token, "token_type": "demo", "email": payload.email}
