from sqlalchemy import Column, Integer, String, Float, ForeignKey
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
    site_id = Column(String, nullable=True)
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
