from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# SQLite: tek bir dosyaya yazan, kurulum gerektirmeyen basit bir veritabanı.
# Öğrenme ve yerel geliştirme için ideal. İleride gerçek kullanıma geçince
# bu satırı bir PostgreSQL bağlantısıyla değiştirmek yeterli olacak -
# geri kalan kod (models.py, routers/*) hiç değişmeyecek.
DATABASE_URL = "sqlite:///./hr.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# FastAPI'nin "Depends" mekanizmasıyla her istek için bir veritabanı
# oturumu (session) açıp, istek bitince otomatik kapatıyoruz.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
