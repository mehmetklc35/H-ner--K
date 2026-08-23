from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/employees", tags=["employees"])


# Herkes (giriş yapmış olmak kaydıyla) listeyi görebiliyor - React Native
# tarafında zaten hangi ekranın hangi veriyi göstereceğine role göre karar
# veriyoruz, ama backend'de de en azından "giriş yapmamış biri hiçbir şey
# göremez" garantisini "Depends(auth.get_current_user)" ile sağlıyoruz.
@router.get("/", response_model=List[schemas.EmployeeOut])
def list_employees(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    return db.query(models.Employee).all()


@router.get("/{employee_id}", response_model=schemas.EmployeeOut)
def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Çalışan bulunamadı")
    return emp


@router.post("/", response_model=schemas.EmployeeOut)
def create_employee(
    payload: schemas.EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    existing = (
        db.query(models.Employee)
        .filter(models.Employee.email == payload.email.lower())
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Bu e-posta zaten kayıtlı")

    data = payload.model_dump(exclude={"password"})
    data["email"] = data["email"].lower()
    emp = models.Employee(**data, hashed_password=auth.hash_password(payload.password))
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp


@router.put("/{employee_id}", response_model=schemas.EmployeeOut)
def update_employee(
    employee_id: int,
    payload: schemas.EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Çalışan bulunamadı")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(emp, key, value)
    db.commit()
    db.refresh(emp)
    return emp


@router.delete("/{employee_id}")
def delete_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Çalışan bulunamadı")
    db.delete(emp)
    db.commit()
    return {"ok": True}
