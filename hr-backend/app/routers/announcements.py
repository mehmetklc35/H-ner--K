from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/announcements", tags=["announcements"])


def _to_out(a: models.Announcement, db: Session) -> dict:
    reads = (
        db.query(models.AnnouncementRead.employee_id)
        .filter(models.AnnouncementRead.announcement_id == a.id)
        .all()
    )
    return {
        "id": a.id,
        "title": a.title,
        "body": a.body,
        "author": a.author,
        "date": a.date,
        "priority": a.priority,
        "read_by": [r[0] for r in reads],
    }


@router.get("/", response_model=List[schemas.AnnouncementOut])
def list_announcements(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    items = db.query(models.Announcement).order_by(models.Announcement.id.desc()).all()
    return [_to_out(a, db) for a in items]


@router.post("/", response_model=schemas.AnnouncementOut)
def create_announcement(
    payload: schemas.AnnouncementCreate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    item = models.Announcement(
        title=payload.title,
        body=payload.body,
        priority=payload.priority,
        author=current_user.name,
        date=datetime.now().strftime("%d.%m.%Y"),
    )
    db.add(item)
    db.commit()
    db.refresh(item)

    # Yayınlayan kişi kendi duyurusunu zaten "okumuş" sayılır.
    db.add(models.AnnouncementRead(announcement_id=item.id, employee_id=current_user.id))
    db.commit()

    return _to_out(item, db)


@router.delete("/{announcement_id}")
def delete_announcement(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    item = db.query(models.Announcement).filter(models.Announcement.id == announcement_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Duyuru bulunamadı")

    # Önce bu duyuruya ait "okundu" kayıtlarını temizliyoruz, sonra duyurunun
    # kendisini siliyoruz - aksi halde bu satırlar "sahipsiz" kalırdı.
    db.query(models.AnnouncementRead).filter(
        models.AnnouncementRead.announcement_id == announcement_id
    ).delete()
    db.delete(item)
    db.commit()
    return {"ok": True}


# Bir duyuruyu HER ZAMAN giriş yapmış kullanıcının kendi adına okundu
# işaretliyoruz - "başkası adına okundu işaretleme" diye bir şey olmasın
# diye body'de employee_id istemiyoruz.
@router.post("/{announcement_id}/read", response_model=schemas.AnnouncementOut)
def mark_as_read(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    item = db.query(models.Announcement).filter(models.Announcement.id == announcement_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Duyuru bulunamadı")

    existing = (
        db.query(models.AnnouncementRead)
        .filter(
            models.AnnouncementRead.announcement_id == announcement_id,
            models.AnnouncementRead.employee_id == current_user.id,
        )
        .first()
    )
    if not existing:
        db.add(models.AnnouncementRead(announcement_id=announcement_id, employee_id=current_user.id))
        db.commit()

    return _to_out(item, db)
