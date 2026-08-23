from sqlalchemy import Column, Integer, String, Float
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
