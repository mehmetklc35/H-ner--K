from pydantic import BaseModel, EmailStr
from typing import Optional


class EmployeeBase(BaseModel):
    name: str
    department: str
    position: str
    email: EmailStr
    phone: str
    start_date: str
    role: str = "employee"
    salary: float = 0
    site_id: Optional[str] = None
    avatar_uri: Optional[str] = None


# Çalışan oluştururken şifre de gerekiyor - ama bunu asla düz metin olarak
# saklamıyoruz, auth.py'deki hash_password ile şifreleyip öyle kaydediyoruz.
class EmployeeCreate(EmployeeBase):
    password: str


# Güncellemede her alan opsiyonel - admin sadece değiştirdiği alanları gönderir.
class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    position: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    start_date: Optional[str] = None
    role: Optional[str] = None
    salary: Optional[float] = None
    site_id: Optional[str] = None
    avatar_uri: Optional[str] = None


# API'den dışarı çıkan (response) şekil - hashed_password ASLA burada yok,
# yanlışlıkla bile client'a şifre bilgisi sızmasın diye.
class EmployeeOut(EmployeeBase):
    id: int

    class Config:
        from_attributes = True  # SQLAlchemy modelinden otomatik dönüştürme


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: EmployeeOut
