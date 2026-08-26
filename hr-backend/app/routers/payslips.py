from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/payslips", tags=["payslips"])


# Bordro kayıtları salt-okunur - uygulamada "yeni bordro ekle" diye bir
# özellik yok, bordrolar seed/muhasebe süreciyle oluşuyor. Bu yüzden
# sadece GET var, POST/PUT/DELETE yok.
#
# NOT: Şimdilik herkes tüm bordroları görebiliyor (React Native tarafı
# zaten employeeId'ye göre client-side filtreliyor). Gerçek kullanımda
# bir çalışanın BAŞKASININ bordrosunu asla görememesi için burada da
# role bazlı bir filtre eklemek gerekir.
@router.get("/", response_model=List[schemas.PayslipOut])
def list_payslips(
    db: Session = Depends(get_db),
    current_user: models.Employee = Depends(auth.get_current_user),
):
    return db.query(models.Payslip).all()
