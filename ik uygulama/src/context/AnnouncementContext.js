import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapAnnouncementFromApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const AnnouncementContext = createContext(null);

export function AnnouncementProvider({ children }) {
  const { token } = useAuth();
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    if (token) {
      refresh();
    } else {
      setAnnouncements([]);
    }
  }, [token]);

  async function refresh() {
    try {
      const data = await apiRequest('/announcements/', { token });
      setAnnouncements(data.map(mapAnnouncementFromApi));
    } catch (e) {
      console.log('Duyurular alınamadı:', e.message);
    }
  }

  // "author" ve "readBy" backend'de otomatik atandığı için (giriş yapmış
  // admin + kendi kendine okundu), buradan sadece title/body/priority gönderiyoruz.
  async function addAnnouncement(data) {
    const created = await apiRequest('/announcements/', {
      method: 'POST',
      token,
      body: { title: data.title, body: data.body, priority: data.priority },
    });
    const mapped = mapAnnouncementFromApi(created);
    setAnnouncements((prev) => [mapped, ...prev]);
    return mapped;
  }

  async function deleteAnnouncement(id) {
    await apiRequest(`/announcements/${id}`, { method: 'DELETE', token });
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }

  // Bir duyuruyu bir çalışan açtığında "okundu" olarak işaretliyoruz.
  // employeeId parametresi artık kullanılmıyor (backend zaten giriş
  // yapmış kullanıcıyı kendisi biliyor) ama ekranlarda kod değişmesin
  // diye imzayı koruyoruz.
  async function markAsRead(id, employeeId) {
    try {
      const updated = await apiRequest(`/announcements/${id}/read`, { method: 'POST', token });
      const mapped = mapAnnouncementFromApi(updated);
      setAnnouncements((prev) => prev.map((a) => (a.id === id ? mapped : a)));
    } catch (e) {
      console.log('Okundu işaretlenemedi:', e.message);
    }
  }

  function getUnreadCount(employeeId) {
    return announcements.filter((a) => !a.readBy.includes(employeeId)).length;
  }

  return (
    <AnnouncementContext.Provider
      value={{ announcements, addAnnouncement, deleteAnnouncement, markAsRead, getUnreadCount }}
    >
      {children}
    </AnnouncementContext.Provider>
  );
}

export function useAnnouncements() {
  return useContext(AnnouncementContext);
}
