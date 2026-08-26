import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Yerelde (kendi bilgisayarında) DATABASE_URL ortam değişkeni tanımlı
# değilse basit bir SQLite dosyasına düşüyoruz - "uvicorn app.main:app"
# hiçbir ek ayar gerektirmeden eskisi gibi çalışmaya devam ediyor.
# Render gibi bir platforma deploy edildiğinde, oraya PostgreSQL
# bağlantı adresini DATABASE_URL ortam değişkeni olarak vereceğiz.
DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./hr.db")

# Render/Heroku gibi platformlar bağlantı adresini eski "postgres://"
# öneki ile veriyor; ayrıca SQLAlchemy'ye modern "psycopg" (v3)
# sürücüsünü kullanmasını söylemek için "+psycopg" eklememiz gerekiyor -
# aksi halde artık kurulu olmayan eski psycopg2'yi aramaya çalışır.
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://") and "+psycopg" not in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

# check_same_thread sadece SQLite'a özgü bir ayar - Postgres'te gerekmiyor.
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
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
