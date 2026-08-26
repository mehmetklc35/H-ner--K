from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/sites", tags=["sites"])


# Herkes şantiye listesini görebiliyor (çalışan formunda şantiye seçmek,
# mesai kartında atanan şantiyeyi göstermek için gerekli) - sadece
# ekleme/düzenleme/silme admin'e özel.
@router.get("/", response_model=List[schemas.SiteOut])
def list_sites(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    return db.query(models.Site).all()


@router.post("/", response_model=schemas.SiteOut)
def create_site(
    payload: schemas.SiteCreate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    site = models.Site(**payload.model_dump())
    db.add(site)
    db.commit()
    db.refresh(site)
    return site


@router.put("/{site_id}", response_model=schemas.SiteOut)
def update_site(
    site_id: int,
    payload: schemas.SiteUpdate,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    site = db.query(models.Site).filter(models.Site.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Şantiye bulunamadı")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(site, key, value)
    db.commit()
    db.refresh(site)
    return site


@router.delete("/{site_id}")
def delete_site(
    site_id: int,
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.require_admin),
):
    site = db.query(models.Site).filter(models.Site.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Şantiye bulunamadı")

    # Bu şantiyeye atanmış çalışanlar varsa atamalarını temizliyoruz -
    # aksi halde artık var olmayan bir şantiyeye işaret eden "sahipsiz"
    # bir site_id kalırdı.
    db.query(models.Employee).filter(models.Employee.site_id == site_id).update({"site_id": None})
    db.delete(site)
    db.commit()
    return {"ok": True}
