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
         role="employee", salary=48000, site_id=1),  # Bornova Konut Projesi
    dict(name="Elif Kaya", department="Satış", position="Satış Müdürü",
         email="elif.kaya@hunerm.com", phone="0535 333 44 55", start_date="18.01.2022",
         role="employee", salary=65000, site_id=None),
    dict(name="Can Öztürk", department="Muhasebe & Finans", position="Muhasebe Uzmanı",
         email="can.ozturk@hunerm.com", phone="0536 444 55 66", start_date="02.06.2023",
         role="employee", salary=38000, site_id=None),
    dict(name="Zeynep Arslan", department="Montaj & Saha", position="Montaj Ustası",
         email="zeynep.arslan@hunerm.com", phone="0537 555 66 77", start_date="22.11.2022",
         role="employee", salary=36000, site_id=2),  # Karşıyaka AVM Klima Tesisatı
    dict(name="Burak Şahin", department="Depo & Lojistik", position="Depo Sorumlusu",
         email="burak.sahin@hunerm.com", phone="0538 666 77 88", start_date="10.04.2023",
         role="employee", salary=32000, site_id=None),
    dict(name="Selin Yıldız", department="Satış", position="Satış Temsilcisi",
         email="selin.yildiz@hunerm.com", phone="0539 777 88 99", start_date="15.02.2024",
         role="employee", salary=34000, site_id=None),
]

# İzmir bölgesindeki örnek şantiye/proje konumları. SIRALAMA ÖNEMLİ: bu
# liste, EMPLOYEES'ten ÖNCE eklendiği için id=1 Bornova, id=2 Karşıyaka
# olacak - yukarıdaki site_id=1/2 referansları buna göre.
SITES = [
    dict(name="Bornova Konut Projesi", address="Bornova, İzmir",
         latitude=38.4681, longitude=27.2166, radius=200),
    dict(name="Karşıyaka AVM Klima Tesisatı", address="Karşıyaka, İzmir",
         latitude=38.4622, longitude=27.1116, radius=150),
    dict(name="Çiğli Fabrika Doğalgaz Hattı", address="Çiğli, İzmir",
         latitude=38.4950, longitude=27.0633, radius=250),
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

    # Şantiyeler ÖNCE ekleniyor - EMPLOYEES listesindeki site_id=1/2
    # referanslarının geçerli olması için.
    for s in SITES:
        db.add(models.Site(**s))
    db.commit()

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

    performance_reviews = [
        dict(employee_id=2, period="2026 Çeyrek 1",
             is_kalitesi=4, iletisim=5, takim_calismasi=4, hedeflere_ulasma=4,
             comment="Mehmet bu çeyrekte servis çağrılarına ortalama müdahale süresini önemli ölçüde kısalttı. Ekip içi iletişimi çok güçlü, saha ekibiyle koordinasyonu örnek gösteriliyor.",
             reviewed_by="Ayşe Yılmaz", date="05.04.2026"),
        dict(employee_id=2, period="2026 Çeyrek 2",
             is_kalitesi=5, iletisim=4, takim_calismasi=5, hedeflere_ulasma=5,
             comment="Harika bir çeyrek geçirdi. Müşteri memnuniyeti anketlerinde teknik servis puanları belirgin şekilde yükseldi, hedeflerin üzerinde performans sergiledi.",
             reviewed_by="Ayşe Yılmaz", date="04.07.2026"),
        dict(employee_id=5, period="2026 Çeyrek 2",
             is_kalitesi=4, iletisim=3, takim_calismasi=4, hedeflere_ulasma=3,
             comment="Montaj işlerinde işçilik kalitesi yüksek, iş güvenliği kurallarına titizlikle uyuyor. Müşteriyle doğrudan iletişim ve zaman planlaması konusunda gelişim alanı var.",
             reviewed_by="Ayşe Yılmaz", date="04.07.2026"),
    ]
    for pr in performance_reviews:
        db.add(models.PerformanceReview(**pr))
    db.commit()

    announcements = [
        dict(title="Ağustos Ayı Toplu Taşıma Desteği Başladı",
             body="Tüm Hüner Mühendislik çalışanları için toplu taşıma kart yükleme desteği bu aydan itibaren başlamıştır. Detaylar ve başvuru için İnsan Kaynakları ile iletişime geçebilirsiniz.",
             author="Ayşe Yılmaz", date="10.08.2026", priority="normal"),
        dict(title="Saha Ekipleri İçin Yeni İş Güvenliği Ekipmanları",
             body="Montaj ve teknik servis ekiplerimiz için yeni iş güvenliği ekipmanları (eldiven, gözlük, gaz dedektörü) depoya teslim edilmiştir. Saha çıkışı öncesi depo sorumlusundan teslim alabilirsiniz.",
             author="Ayşe Yılmaz", date="15.08.2026", priority="important"),
    ]
    for ann in announcements:
        item = models.Announcement(**ann)
        db.add(item)
        db.commit()
        db.refresh(item)
        # Mock veride ikisi de Ayşe (id=1) tarafından zaten "okunmuş" durumdaydı.
        db.add(models.AnnouncementRead(announcement_id=item.id, employee_id=1))
    db.commit()

    # Geçmiş mesai kayıtları - bunlar konum takibi eklenmeden ÖNCEki
    # dönemi temsil ediyor, o yüzden konum alanları boş (null).
    attendance_records = [
        dict(employee_id=2, date="13.08.2026", check_in="09:05", check_out="18:10"),
        dict(employee_id=2, date="14.08.2026", check_in="08:58", check_out="18:02"),
        dict(employee_id=2, date="17.08.2026", check_in="09:12", check_out="17:55"),
        dict(employee_id=5, date="17.08.2026", check_in="09:00", check_out="18:00"),
        dict(employee_id=3, date="17.08.2026", check_in="09:20", check_out="18:30"),
    ]
    for att in attendance_records:
        db.add(models.AttendanceRecord(**att))
    db.commit()

    db.close()
    print(f"{len(EMPLOYEES)} çalışan, {len(SITES)} şantiye, {len(leave_requests)} izin talebi, {payslip_count} bordro, "
          f"{len(performance_reviews)} performans değerlendirmesi, {len(announcements)} duyuru ve "
          f"{len(attendance_records)} mesai kaydı eklendi.")
    print(f"Hepsinin şifresi: {DEFAULT_PASSWORD}")


if __name__ == "__main__":
    seed()
