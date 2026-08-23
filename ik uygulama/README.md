# İK Uygulaması (hr-app)

## Nasıl çalıştırılır?

1. Bu klasörü bilgisayarında bir yere çıkart (unzip).
2. Terminali aç, klasörün içine gir:
   ```
   cd hr-app
   ```
3. Bağımlılıkları kur:
   ```
   npm install
   ```
4. Sunucuyu başlat:
   ```
   npx expo start
   ```
5. Terminalde çıkan QR kodu, Android telefonunda **Expo Go** uygulaması ile okut.

## Proje yapısı

```
src/
  theme/       -> renkler, boşluklar (tek yerden yönetim)
  data/        -> sahte (mock) veriler — ileride API ile değişecek
  navigation/  -> alt sekmeler ve ekranlar arası geçiş
  screens/     -> her ekranın kendi dosyası
```

## Şu ana kadar neler var?

- Ana Sayfa: özet kartlar + son izin talepleri
- Çalışanlar: liste + detay ekranı (dokununca açılıyor)
- İzinler: izin talepleri listesi ve durum rozetleri
- Profil: statik menü (ileride ayarlar/çıkış eklenecek)

## Sırada ne var?

- Giriş (login) ekranı
- Çalışan ekleme/düzenleme formu
- İzin talebi oluşturma formu
- Gerçek backend bağlantısı
