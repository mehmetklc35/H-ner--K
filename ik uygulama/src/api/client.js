// Tüm API çağrıları bu fonksiyondan geçiyor - tek bir yerden hata
// yönetimi, token ekleme ve JSON çözme yapıyoruz. Her Context'te tekrar
// tekrar fetch/try-catch yazmak yerine, "apiRequest('/employees/', ...)"
// demek yeterli oluyor.

import { API_BASE_URL } from '../config';

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkError) {
    // fetch, sunucuya HİÇ ulaşamazsa (kapalı, yanlış IP, farklı ağ vb.)
    // burayı tetikler - kullanıcıya teknik hata yerine anlaşılır bir mesaj veriyoruz.
    throw new Error(
      'Sunucuya bağlanılamadı. Backend çalışıyor mu ve config.js\'teki IP adresi doğru mu kontrol et.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    // DELETE gibi bazı isteklerde boş gövde dönebilir, bu normal.
  }

  if (!response.ok) {
    const message = data?.detail;
    throw new Error(typeof message === 'string' ? message : 'Bir hata oluştu.');
  }

  return data;
}
