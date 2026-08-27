// Backend artık Render'da, internete açık olarak çalışıyor - telefonun
// bilgisayarınla aynı Wi-Fi'de olmasına GEREK YOK, her yerden bağlanabilir.
//
// NOT: Render'ın ücretsiz planı, 15 dakika kullanılmayınca sunucuyu
// "uyutuyor" - uzun bir aradan sonra ilk istek ~30-60 saniye sürebilir
// (sunucu "uyanırken"), bu normaldir, bir hata değildir.
export const API_BASE_URL = 'https://huner-ik-api.onrender.com';
