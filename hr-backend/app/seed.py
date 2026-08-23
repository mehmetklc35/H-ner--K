"""
Bu script, React Native tarafındaki mock employees.js verisinin BİREBİR
aynısını gerçek veritabanına yazıyor - böylece uygulamayı gerçek API'ye
bağladığımızda tanıdık isimler/e-postalarla test etmeye devam edebiliyoruz.

Çalıştırmak için: python -m app.seed
"""

from .database import SessionLocal, engine, Base
from . import models, auth

Base.metadata.create_all(bind=engine)

# NOT: Gerçek kullanıma geçilirken her çalışana kendi şifresini
# belirlemesi için bir "ilk giriş / şifre sıfırlama" akışı eklemek gerekir.
# Şimdilik hepsi aynı basit şifreyle başlıyor, test için yeterli.
DEFAULT_PASSWORD = "sifre123"

EMPLOYEES = [
    dict(name="Ayşe Yılmaz", department="İnsan Kaynakları", position="İK Uzmanı",
         email="ayse.yilmaz@hunerm.com", phone="0532 111 22 33", start_date="12.03.2021",
         role="admin", salary=45000, site_id=None),
    dict(name="Mehmet Demir", department="Teknik Servis", position="Teknik Servis Şefi",
         email="mehmet.demir@hunerm.com", phone="0533 222 33 44", start_date="05.09.2019",
         role="employee", salary=48000, site_id="s1"),
    dict(name="Elif Kaya", department="Satış", position="Satış Müdürü",
         email="elif.kaya@hunerm.com", phone="0535 333 44 55", start_date="18.01.2022",
         role="employee", salary=65000, site_id=None),
    dict(name="Can Öztürk", department="Muhasebe & Finans", position="Muhasebe Uzmanı",
         email="can.ozturk@hunerm.com", phone="0536 444 55 66", start_date="02.06.2023",
         role="employee", salary=38000, site_id=None),
    dict(name="Zeynep Arslan", department="Montaj & Saha", position="Montaj Ustası",
         email="zeynep.arslan@hunerm.com", phone="0537 555 66 77", start_date="22.11.2022",
         role="employee", salary=36000, site_id="s2"),
    dict(name="Burak Şahin", department="Depo & Lojistik", position="Depo Sorumlusu",
         email="burak.sahin@hunerm.com", phone="0538 666 77 88", start_date="10.04.2023",
         role="employee", salary=32000, site_id=None),
    dict(name="Selin Yıldız", department="Satış", position="Satış Temsilcisi",
         email="selin.yildiz@hunerm.com", phone="0539 777 88 99", start_date="15.02.2024",
         role="employee", salary=34000, site_id=None),
]


def seed():
    db = SessionLocal()
    if db.query(models.Employee).count() > 0:
        print("Veritabanında zaten çalışan var, seed atlanıyor.")
        db.close()
        return

    hashed = auth.hash_password(DEFAULT_PASSWORD)
    for e in EMPLOYEES:
        db.add(models.Employee(**e, hashed_password=hashed))

    db.commit()
    db.close()
    print(f"{len(EMPLOYEES)} çalışan eklendi.")
    print(f"Hepsinin şifresi: {DEFAULT_PASSWORD}")


if __name__ == "__main__":
    seed()
