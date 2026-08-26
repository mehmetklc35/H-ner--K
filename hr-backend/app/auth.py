from datetime import datetime, timedelta, timezone
import os
import bcrypt
from jose import jwt, JWTError
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from . import models
from .database import get_db

# ÖNEMLİ: Yerelde çalışırken ortam değişkeni tanımlı değilse aşağıdaki
# sabit değeri kullanıyoruz (geliştirme için sorun değil). Render'a deploy
# ederken SECRET_KEY'i orada bir ortam değişkeni olarak GERÇEK, rastgele
# bir değerle tanımlayacağız - koda gömülü bırakmıyoruz.
SECRET_KEY = os.environ.get("SECRET_KEY", "huner-muhendislik-gecici-gizli-anahtar-degistir")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 gün - mobil uygulamada kullanıcıyı sık sık çıkışa zorlamamak için uzun tutuyoruz

# NOT: Şifre hashleme için "passlib" yerine "bcrypt" kütüphanesini
# DOĞRUDAN kullanıyoruz. passlib, bcrypt'in yeni sürümleriyle sürüm
# tespiti konusunda uyumluluk sorunu yaşıyor (ve zaten yıllardır
# güncellenmiyor) - bcrypt'i doğrudan çağırmak hem daha basit hem daha sağlam.
# tokenUrl: sadece Swagger dokümantasyonunun "Authorize" butonu için gerekli,
# gerçek işlevsellik zaten routers/auth.py'deki /auth/login'de.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# Bu fonksiyon, gelen isteğin "Authorization: Bearer <token>" başlığını
# çözüp hangi çalışana ait olduğunu buluyor. Diğer tüm korumalı endpoint'ler
# bunu "Depends(get_current_user)" olarak kullanıyor.
def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> models.Employee:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Kimlik doğrulanamadı",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        employee_id = payload.get("sub")
        if employee_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(models.Employee).filter(models.Employee.id == int(employee_id)).first()
    if user is None:
        raise credentials_exception
    return user


# Sadece admin'in yapabileceği işlemler için (çalışan ekleme/silme vb.)
# bunu kullanıyoruz - normal bir çalışan çağırırsa 403 Forbidden döner.
def require_admin(current_user: models.Employee = Depends(get_current_user)) -> models.Employee:
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Bu işlem için yönetici yetkisi gerekiyor")
    return current_user
