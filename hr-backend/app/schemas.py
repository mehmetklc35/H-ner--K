from pydantic import BaseModel, EmailStr
from typing import Optional, List


class EmployeeBase(BaseModel):
    name: str
    department: str
    position: str
    email: EmailStr
    phone: str
    start_date: str
    role: str = "employee"
    salary: float = 0
    site_id: Optional[int] = None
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
    site_id: Optional[int] = None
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


class LeaveRequestCreate(BaseModel):
    type: str
    start_date: str
    end_date: str


class LeaveStatusUpdate(BaseModel):
    status: str  # "Onaylandı" | "Reddedildi" | "Bekliyor"


class LeaveRequestOut(BaseModel):
    id: int
    employee_id: int
    employee_name: str
    type: str
    start_date: str
    end_date: str
    status: str


# NOT: Bu bordro hesaplaması gerçek bordro mevzuatına birebir uymuyor,
# sadece örnek/gösterim amaçlı basitleştirilmiş bir hesaplama (React
# Native tarafındaki data/payroll.js'de de aynı uyarı var).
class PayslipOut(BaseModel):
    id: int
    employee_id: int
    month: str
    gross: float
    sgk: float
    issizlik: float
    gelir_vergisi: float
    damga_vergisi: float
    net: float

    class Config:
        from_attributes = True


class PerformanceReviewCreate(BaseModel):
    employee_id: int
    period: str
    scores: dict  # {"isKalitesi": 1-5, "iletisim": 1-5, "takimCalismasi": 1-5, "hedeflereUlasma": 1-5}
    comment: str


class PerformanceReviewOut(BaseModel):
    id: int
    employee_id: int
    period: str
    scores: dict
    comment: str
    reviewed_by: str
    date: str


class AnnouncementCreate(BaseModel):
    title: str
    body: str
    priority: str = "normal"


class AnnouncementOut(BaseModel):
    id: int
    title: str
    body: str
    author: str
    date: str
    priority: str
    read_by: List[int]


class SiteBase(BaseModel):
    name: str
    address: str
    latitude: float
    longitude: float
    radius: int


class SiteCreate(SiteBase):
    pass


class SiteUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    radius: Optional[int] = None


class SiteOut(SiteBase):
    id: int

    class Config:
        from_attributes = True


class AttendanceCheckIn(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    distance_meters: Optional[int] = None
    within_site: Optional[bool] = None
    site_id: Optional[int] = None
    site_name: Optional[str] = None


class AttendanceOut(BaseModel):
    id: int
    employee_id: int
    date: str
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    distance_meters: Optional[int] = None
    within_site: Optional[bool] = None
    site_id: Optional[int] = None
    site_name: Optional[str] = None

    class Config:
        from_attributes = True
