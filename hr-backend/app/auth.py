from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from . import models
from .database import get_db

# ÖNEMLİ: Bu, sadece geliştirme/öğrenme aşaması için basit bir gizli anahtar.
# Gerçek kullanıma geçerken bunu bir ortam değişkeninden (.env dosyası)
# okumalısın, koda gömülü bırakmamalısın.
SECRET_KEY = "huner-muhendislik-gecici-gizli-anahtar-degistir"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 gün - mobil uygulamada kullanıcıyı sık sık çıkışa zorlamamak için uzun tutuyoruz

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
# tokenUrl: sadece Swagger dokümantasyonunun "Authorize" butonu için gerekli,
# gerçek işlevsellik zaten routers/auth.py'deki /auth/login'de.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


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
