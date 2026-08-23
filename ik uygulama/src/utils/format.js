// Farklı ekranlarda (liste, detay) aynı formatı kullanmak için tek yerden.
export function formatCurrency(amount) {
  return new Intl.NumberFormat('tr-TR').format(amount) + ' ₺';
}

// Bugünün tarihini projede kullandığımız GG.AA.YYYY formatına çeviriyor.
// Performans değerlendirmesi oluşturulduğunda "date" alanını otomatik doldurmak için.
export function todayFormatted() {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

// Şu anki saati "SS:DD" formatında döndürür - check-in/check-out saatleri için.
export function nowTimeFormatted() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

// İki "SS:DD" saati arasındaki farkı "Xs Ydk" olarak hesaplıyor - toplam
// çalışma süresini göstermek için (giriş/çıkış saatleri arasındaki fark).
export function diffHoursMinutes(startHHMM, endHHMM) {
  const [sh, sm] = startHHMM.split(':').map(Number);
  const [eh, em] = endHHMM.split(':').map(Number);
  let totalMin = (eh * 60 + em) - (sh * 60 + sm);
  if (totalMin < 0) totalMin = 0;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}s ${m}dk`;
}

// İki GPS koordinatı arasındaki mesafeyi metre cinsinden hesaplıyor
// (Haversine formülü). Çalışanın gerçekten şantiyede olup olmadığını
// anlamak için kullanıyoruz - herhangi bir harita API'sine ihtiyaç yok.
export function distanceInMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Dünya yarıçapı (metre)
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Mesafeyi okunabilir şekilde formatlıyor: 800m altı metre, üstü km.
export function formatDistance(meters) {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

const DAYS_TR = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

// Ana Sayfa'nın üst alanında "23 Ağustos, Pazar" gibi okunaklı bir tarih
// göstermek için. Intl.DateTimeFormat yerine sabit Türkçe dizilerle
// yapıyoruz - Hermes motorunda locale desteği garantili olmayabiliyor.
export function getTodayLong() {
  const d = new Date();
  return `${d.getDate()} ${MONTHS_TR[d.getMonth()]}, ${DAYS_TR[d.getDay()]}`;
}

// Saate göre "Günaydın / İyi günler / İyi akşamlar" - Ana Sayfa'daki
// selamlamayı kişiselleştiriyor.
export function getGreeting() {
  const h = new Date().getHours();
  if (h < 6) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}
