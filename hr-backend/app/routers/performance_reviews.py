from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/performance-reviews", tags=["performance-reviews"])

SCORE_KEYS = ["isKalitesi", "iletisim", "takimCalismasi", "hedeflereUlasma"]


# Veritabanında 4 ayrı sütun olarak duran puanları, API dışına "scores"
# adında tek bir iç içe obje olarak veriyoruz - React Native tarafı
# zaten bu şekli bekliyor (StarRating bileşenleri scores.isKalitesi vb. okuyor).
def _to_out(r: models.PerformanceReview) -> dict:
    return {
        "id": r.id,
        "employee_id": r.employee_id,
        "period": r.period,
        "scores": {
            "isKalitesi": r.is_kalitesi,
            "iletisim": r.iletisim,
            "takimCalismasi": r.takim_calismasi,
            "hedeflereUlasma": r.hedeflere_ulasma,
        },
        "comment": r.comment,
        "reviewed_by": r.reviewed_by,
        "date": r.date,
    }


@router.get("/", response_model=List[schemas.PerformanceReviewOut])
def list_reviews(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    reviews = db.query(models.PerformanceReview).order_by(models.PerformanceReview.id.desc()).all()
    return [_to_out(r) for r in reviews]


# Sadece admin değerlendirme oluşturabiliyor - "reviewed_by" alanını
# client'tan almıyoruz, giriş yapmış adminin adını otomatik kullanıyoruz
# (biri başkasının adına değerlendirme yazmış gibi göstermesin diye).
@router.post("/", response_model=schemas.PerformanceReviewOut)
def create_review(
    payload: schemas.PerformanceReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    missing = [k for k in SCORE_KEYS if k not in payload.scores]
    if missing:
        raise HTTPException(status_code=400, detail=f"Eksik puanlar: {', '.join(missing)}")

    review = models.PerformanceReview(
        employee_id=payload.employee_id,
        period=payload.period,
        is_kalitesi=payload.scores["isKalitesi"],
        iletisim=payload.scores["iletisim"],
        takim_calismasi=payload.scores["takimCalismasi"],
        hedeflere_ulasma=payload.scores["hedeflereUlasma"],
        comment=payload.comment,
        reviewed_by=current_user.name,
        date=datetime.now().strftime("%d.%m.%Y"),
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return _to_out(review)
