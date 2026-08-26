from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    department = Column(String, nullable=False)
    position = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, nullable=False)
    start_date = Column(String, nullable=False)  # "GG.AA.YYYY" - React Native tarafıyla aynı format
    role = Column(String, default="employee")  # "admin" | "employee"
    salary = Column(Float, default=0)
    site_id = Column(Integer, ForeignKey("sites.id"), nullable=True)
    avatar_uri = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)


class LeaveRequest(Base):
    __tablename__ = "leave_requests"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)
    type = Column(String, nullable=False)
    start_date = Column(String, nullable=False)
    end_date = Column(String, nullable=False)
    status = Column(String, default="Bekliyor")  # Bekliyor | Onaylandı | Reddedildi

    # Bu ilişki sayesinde req.employee.name diyerek çalışanın adına
    # ayrı bir sorgu yazmadan ulaşabiliyoruz (SQLAlchemy otomatik JOIN yapıyor).
    employee = relationship("Employee")


class Payslip(Base):
    __tablename__ = "payslips"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)
    month = Column(String, nullable=False)
    gross = Column(Float, nullable=False)
    sgk = Column(Float, nullable=False)
    issizlik = Column(Float, nullable=False)
    gelir_vergisi = Column(Float, nullable=False)
    damga_vergisi = Column(Float, nullable=False)
    net = Column(Float, nullable=False)


class PerformanceReview(Base):
    __tablename__ = "performance_reviews"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)
    period = Column(String, nullable=False)
    # "scores" objesini tek bir JSON sütun yerine 4 ayrı sütuna yazıyoruz -
    # kriterler sabit (uygulamada hep aynı 4 tanesi var), bu yüzden düz
    # sütunlar sorgulama/okuma açısından JSON'dan daha basit.
    is_kalitesi = Column(Integer, nullable=False)
    iletisim = Column(Integer, nullable=False)
    takim_calismasi = Column(Integer, nullable=False)
    hedeflere_ulasma = Column(Integer, nullable=False)
    comment = Column(String, nullable=False)
    reviewed_by = Column(String, nullable=False)
    date = Column(String, nullable=False)


class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    body = Column(String, nullable=False)
    author = Column(String, nullable=False)
    date = Column(String, nullable=False)
    priority = Column(String, default="normal")  # "normal" | "important"


# Bir duyuruyu kim(ler) okumuş - many-to-many ilişki için basit bir ara
# tablo. "Bekir bu duyuruyu okudu mu?" sorusunun cevabı burada.
class AnnouncementRead(Base):
    __tablename__ = "announcement_reads"

    id = Column(Integer, primary_key=True, index=True)
    announcement_id = Column(Integer, ForeignKey("announcements.id"), nullable=False)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)


class Site(Base):
    __tablename__ = "sites"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    address = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    radius = Column(Integer, nullable=False)  # metre - bu yarıçapın içi "şantiyede" sayılır


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)
    date = Column(String, nullable=False)  # "GG.AA.YYYY"
    check_in = Column(String, nullable=True)
    check_out = Column(String, nullable=True)
    # Konum doğrulama alanları - çalışanın bir şantiyesi yoksa ya da konum
    # izni vermediyse hepsi boş (null) kalabilir, mesai kaydı yine oluşur.
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    distance_meters = Column(Integer, nullable=True)
    within_site = Column(Boolean, nullable=True)
    site_id = Column(Integer, ForeignKey("sites.id"), nullable=True)
    site_name = Column(String, nullable=True)
