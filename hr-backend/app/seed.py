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


# NOT: Gerçek bordro mevzuatına birebir uymuyor, sadece örnek/gösterim
# amaçlı basitleştirilmiş bir hesaplama (React Native tarafındaki
# data/payroll.js'deki formülün BİREBİR aynısı - iki taraf da aynı
# rakamları üretsin diye).
PAYROLL_MONTHS = ["Haziran 2026", "Temmuz 2026", "Ağustos 2026"]


def compute_deductions(gross: float):
    sgk = round(gross * 0.14)
    issizlik = round(gross * 0.01)
    gelir_vergisi = round(gross * 0.15)
    damga_vergisi = round(gross * 0.00759)
    net = gross - sgk - issizlik - gelir_vergisi - damga_vergisi
    return sgk, issizlik, gelir_vergisi, damga_vergisi, net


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

    # employee_id'ler, EMPLOYEES listesindeki sıraya göre 1'den başlayarak
    # otomatik atanıyor (Ayşe=1, Mehmet=2, Elif=3, Can=4, Zeynep=5, Burak=6, Selin=7)
    leave_requests = [
        dict(employee_id=1, type="Yıllık İzin", start_date="18.08.2026", end_date="22.08.2026", status="Bekliyor"),
        dict(employee_id=2, type="Hastalık İzni", start_date="10.08.2026", end_date="11.08.2026", status="Onaylandı"),
        dict(employee_id=3, type="Yıllık İzin", start_date="01.09.2026", end_date="05.09.2026", status="Bekliyor"),
        dict(employee_id=4, type="Mazeret İzni", start_date="14.08.2026", end_date="14.08.2026", status="Reddedildi"),
    ]
    for lr in leave_requests:
        db.add(models.LeaveRequest(**lr))
    db.commit()

    # Her çalışan için, PAYROLL_MONTHS listesindeki her ay bir bordro
    # kaydı üretiyoruz - data/payroll.js'deki mock mantığın birebir aynısı.
    all_employees = db.query(models.Employee).all()
    payslip_count = 0
    for emp in all_employees:
        for month in PAYROLL_MONTHS:
            sgk, issizlik, gelir_vergisi, damga_vergisi, net = compute_deductions(emp.salary)
            db.add(models.Payslip(
                employee_id=emp.id,
                month=month,
                gross=emp.salary,
                sgk=sgk,
                issizlik=issizlik,
                gelir_vergisi=gelir_vergisi,
                damga_vergisi=damga_vergisi,
                net=net,
            ))
            payslip_count += 1
    db.commit()

    db.close()
    print(f"{len(EMPLOYEES)} çalışan, {len(leave_requests)} izin talebi ve {payslip_count} bordro kaydı eklendi.")
    print(f"Hepsinin şifresi: {DEFAULT_PASSWORD}")


if __name__ == "__main__":
    seed()
