from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/leave-requests", tags=["leave-requests"])

VALID_STATUSES = {"Bekliyor", "Onaylandı", "Reddedildi"}


# LeaveRequest tablosunda çalışanın adı YOK (sadece employee_id var) - bunu
# her seferinde ayrı sorgu yazmak yerine, "employee" ilişkisi üzerinden
# (req.employee.name) okuyup response'a ekliyoruz. Bu, veriyi iki yerde
# tutup birbirinden kopmasını (isim değişince eski kayıtların bayatlaması)
# önlüyor - normalize edilmiş veritabanı tasarımının faydası tam burada.
def _to_out(req: models.LeaveRequest) -> dict:
    return {
        "id": req.id,
        "employee_id": req.employee_id,
        "employee_name": req.employee.name,
        "type": req.type,
        "start_date": req.start_date,
        "end_date": req.end_date,
        "status": req.status,
    }


# NOT: Şimdilik herkes tüm talepleri görebiliyor (React Native tarafı zaten
# admin/çalışan ekranlarında kendi filtrelemesini yapıyor - bu da mevcut
# davranışla birebir eşleşiyor). Gerçek/hassas bir kullanımda, çalışanın
# sadece KENDİ taleplerini görebilmesi için burada role bazlı bir filtre
# eklemek gerekir.
@router.get("/", response_model=List[schemas.LeaveRequestOut])
def list_leave_requests(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    reqs = db.query(models.LeaveRequest).order_by(models.LeaveRequest.id.desc()).all()
    return [_to_out(r) for r in reqs]


# Talep, HER ZAMAN giriş yapmış kullanıcının kendi adına oluşturuluyor -
# client'tan "başka birinin adına" talep oluşturulmasını (employee_id
# göndererek) engellemek için body'de employee_id İSTEMİYORUZ, doğrudan
# current_user.id kullanıyoruz.
@router.post("/", response_model=schemas.LeaveRequestOut)
def create_leave_request(
    payload: schemas.LeaveRequestCreate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    req = models.LeaveRequest(
        employee_id=current_user.id,
        type=payload.type,
        start_date=payload.start_date,
        end_date=payload.end_date,
        status="Bekliyor",
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return _to_out(req)


@router.put("/{request_id}/status", response_model=schemas.LeaveRequestOut)
def update_leave_status(
    request_id: int,
    payload: schemas.LeaveStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    req = db.query(models.LeaveRequest).filter(models.LeaveRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="İzin talebi bulunamadı")
    if payload.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail="Geçersiz durum")

    req.status = payload.status
    db.commit()
    db.refresh(req)
    return _to_out(req)
