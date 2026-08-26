from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/attendance", tags=["attendance"])


def _today() -> str:
    return datetime.now().strftime("%d.%m.%Y")


def _now_time() -> str:
    return datetime.now().strftime("%H:%M")


# NOT: Şimdilik herkes tüm mesai kayıtlarını görebiliyor (React Native
# tarafı zaten employeeId'ye göre client-side filtreliyor - admin'in
# "Bugün Sahada" özeti de bu şekilde çalışıyor). Gerçek kullanımda bir
# çalışanın BAŞKASININ mesai geçmişini görememesi için (admin hariç)
# burada da bir filtre eklemek gerekir.
@router.get("/", response_model=List[schemas.AttendanceOut])
def list_attendance(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    return db.query(models.AttendanceRecord).all()


# Giriş, HER ZAMAN giriş yapmış kullanıcının kendi adına oluşturuluyor -
# "başkası adına giriş yapma" diye bir şey olmasın diye body'de
# employee_id istemiyoruz.
@router.post("/check-in", response_model=schemas.AttendanceOut)
def check_in(
    payload: schemas.AttendanceCheckIn,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    today = _today()
    existing = (
        db.query(models.AttendanceRecord)
        .filter(
            models.AttendanceRecord.employee_id == current_user.id,
            models.AttendanceRecord.date == today,
        )
        .first()
    )
    if existing:
        return existing  # aynı gün ikinci kez giriş yapılamaz

    record = models.AttendanceRecord(
        employee_id=current_user.id,
        date=today,
        check_in=_now_time(),
        **payload.model_dump(),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.post("/check-out", response_model=schemas.AttendanceOut)
def check_out(
    payload: schemas.AttendanceCheckIn,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    today = _today()
    record = (
        db.query(models.AttendanceRecord)
        .filter(
            models.AttendanceRecord.employee_id == current_user.id,
            models.AttendanceRecord.date == today,
            models.AttendanceRecord.check_out.is_(None),
        )
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="Bugün için açık bir mesai kaydı bulunamadı")

    record.check_out = _now_time()
    # exclude_unset: çıkışta konum al(a)madıysak (izin verilmedi vb.),
    # giriş anında kaydedilmiş şantiye bilgisini boşa (null) çevirmeyelim.
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(record, key, value)
    db.commit()
    db.refresh(record)
    return record
