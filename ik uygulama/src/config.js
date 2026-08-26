// ÖNEMLİ: Bu adresi kendi bilgisayarının yerel Wi-Fi IP adresiyle
// güncellemen gerekiyor. Windows'ta terminalde "ipconfig" yaz, "IPv4
// Address" satırına bak (Expo'yu başlatırken "exp://IP:8081" şeklinde
// gördüğün IP ile aynı olmalı - port farklı, IP aynı).
//
// Backend sunucusu (uvicorn) çalışmıyorsa ya da bu adres yanlışsa,
// giriş ekranında "Sunucuya bağlanılamadı" hatası alırsın.
export const API_BASE_URL = 'http://192.168.1.104:8000';
