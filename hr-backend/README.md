# Hüner Mühendislik İK - Backend (Python / FastAPI)

## Kurulum (ilk sefer)

Terminalde bu klasörün içinde:

```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

(`venv\Scripts\activate` Windows için; her yeni terminal açtığında tekrar
çalıştırman gerekiyor - bu, "hangi Python kurulumunu kullanıyoruz" diye
izole bir ortam açıyor.)

## Veritabanını hazırla (ilk sefer, sonra tekrar gerekmiyor)

```
python -m app.seed
```

Bu, `hr.db` adında bir SQLite dosyası oluşturup 7 mock çalışanı ekliyor.
Hepsinin şifresi: `sifre123`

## Sunucuyu çalıştır

```
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- `--reload`: kod değiştikçe sunucu otomatik yeniden başlıyor (geliştirme için).
- `--host 0.0.0.0`: sadece bilgisayarından değil, aynı Wi-Fi'deki telefonundan
  da erişilebilsin diye (Expo'da da aynı mantığı kullanmıştık).

Sunucu ayaktayken taray\u0131c\u0131dan şunu aç: **http://localhost:8000/docs**
Bu, FastAPI'nin otomatik oluşturduğu interaktif dokümantasyon (Swagger UI) -
her endpoint'i tarayıcıdan deneyebilirsin, ayrı bir Postman kurmana gerek yok.

## Telefondan/React Native'den bağlanmak için

Bilgisayarının yerel IP adresini bul (Expo başlatırken terminalde
`exp://192.168.x.x:8081` şeklinde görmüştün - aynı IP, farklı port):

```
ipconfig
```

"IPv4 Address" satırındaki adresi not al (örn. `192.168.1.104`). React
Native tarafında API adresi olarak `http://192.168.1.104:8000` kullanacağız
(bunu ben ayarlayacağım, sen sadece IP'yi bana söylemen yeterli).

## Proje yapısı

```
app/
  main.py          -> FastAPI uygulaması, tüm router'ları birleştiriyor
  database.py      -> Veritabanı bağlantısı (SQLite)
  models.py        -> Veritabanı tabloları (SQLAlchemy)
  schemas.py       -> API'ye giren/çıkan veri şekilleri (Pydantic)
  auth.py          -> Giriş, şifre hashleme, JWT token doğrulama
  seed.py          -> Başlangıç mock verisini veritabanına yazan script
  routers/
    auth.py        -> POST /auth/login
    employees.py   -> GET/POST/PUT/DELETE /employees
```

## Şu ana kadar neler var?

- Giriş (JWT token ile)
- Çalışan listesi, detay, ekleme, güncelleme, silme (sadece admin ekleyip
  silebiliyor - `require_admin` ile korunuyor)

## Sırada ne var?

- İzin talepleri
- Bordro
- Performans değerlendirmeleri
- Duyurular
- Mesai/konum takibi
- Şantiyeler

Bunları da aynı desenle (model + schema + router) sırayla ekleyeceğiz.
