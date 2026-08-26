// AuthContext ile aynı mantık: izin taleplerini tek bir yerde (state) tutup,
// hem çalışanın "İzinlerim" ekranına hem admin'in "Yönetim" ekranına
// AYNI veriyi, canlı (güncel) şekilde veriyoruz. Admin bir talebi onaylayınca,
// bu state değişir ve onu kullanan her ekran otomatik yeniden çizilir (re-render).
//
// ARTIK GERÇEK BACKEND: talepler PostgreSQL/SQLite'ta saklanıyor.
// createRequest'te employeeId/employeeName parametrelerini hâlâ alıyoruz
// (ekranlarda kod değişmesin diye) ama backend zaten talebi HER ZAMAN
// giriş yapmış kullanıcının kendi adına oluşturuyor - bu parametreler
// backend'e gönderilmiyor bile, sadece eski imzayı koruyoruz.

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapLeaveFromApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const LeaveContext = createContext(null);

export function LeaveProvider({ children }) {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    if (token) {
      refreshRequests();
    } else {
      setRequests([]);
    }
  }, [token]);

  async function refreshRequests() {
    try {
      const data = await apiRequest('/leave-requests/', { token });
      setRequests(data.map(mapLeaveFromApi));
    } catch (e) {
      console.log('İzin talepleri alınamadı:', e.message);
    }
  }

  // Admin onayla/reddet butonlarına basınca çağrılıyor. Hata olursa (örn.
  // bağlantı koptu) ekrana sessizce bir uyarı basıyoruz - buton tekrar
  // denenebilir durumda kalıyor.
  async function updateStatus(id, status) {
    try {
      const updated = await apiRequest(`/leave-requests/${id}/status`, {
        method: 'PUT',
        token,
        body: { status },
      });
      const mapped = mapLeaveFromApi(updated);
      setRequests((prev) => prev.map((r) => (r.id === id ? mapped : r)));
    } catch (e) {
      console.log('Durum güncellenemedi:', e.message);
    }
  }

  // Çalışan yeni bir izin talebi oluşturduğunda çağrılır. Formdan hata
  // yakalanabilsin diye burada try/catch YAPMIYORUZ - hata varsa yukarı
  // (LeaveRequestFormScreen'e) fırlıyor.
  async function createRequest(employeeId, employeeName, data) {
    const created = await apiRequest('/leave-requests/', {
      method: 'POST',
      token,
      body: { type: data.type, start_date: data.startDate, end_date: data.endDate },
    });
    const mapped = mapLeaveFromApi(created);
    setRequests((prev) => [mapped, ...prev]);
    return mapped;
  }

  return (
    <LeaveContext.Provider value={{ requests, updateStatus, createRequest }}>
      {children}
    </LeaveContext.Provider>
  );
}

export function useLeaves() {
  return useContext(LeaveContext);
}
