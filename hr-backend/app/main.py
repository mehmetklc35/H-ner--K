from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from . import seed
from .routers import auth as auth_router
from .routers import employees as employees_router
from .routers import leave_requests as leave_requests_router
from .routers import payslips as payslips_router
from .routers import performance_reviews as performance_reviews_router
from .routers import announcements as announcements_router
from .routers import sites as sites_router
from .routers import attendance as attendance_router

# Uygulama ilk kez başladığında tabloları oluşturuyor (zaten varsa dokunmuyor).
Base.metadata.create_all(bind=engine)

# Render gibi bir platformda elle terminal komutu çalıştırma imkânımız
# olmayabilir (ücretsiz planlarda "shell" erişimi kısıtlı) - bu yüzden
# seed() fonksiyonunu uygulama her başladığında burada çağırıyoruz.
# seed.py zaten "veritabanında çalışan varsa hiçbir şey yapma" kontrolü
# içeriyor, yani bu tamamen güvenli: ilk açılışta veriyi oluşturur, sonraki
# her yeniden başlatmada (deploy, sunucu uyanması vb.) hiçbir şey yapmaz.
seed.seed()

app = FastAPI(title="Hüner Mühendislik İK API")

# CORS: React Native uygulaması API'ye farklı bir "origin"den istek atıyor.
# Mobil uygulamalarda CORS aslında tarayıcılardaki kadar kritik değil ama
# yine de standart pratik olarak açıyoruz - ileride bir web paneli
# eklersek zaten hazır olsun.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(employees_router.router)
app.include_router(leave_requests_router.router)
app.include_router(payslips_router.router)
app.include_router(performance_reviews_router.router)
app.include_router(announcements_router.router)
app.include_router(sites_router.router)
app.include_router(attendance_router.router)


@app.get("/")
def root():
    return {"status": "ok", "message": "Hüner Mühendislik İK API çalışıyor"}
