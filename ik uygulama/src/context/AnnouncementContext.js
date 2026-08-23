import React, { createContext, useContext, useState } from 'react';
import { announcements as initialAnnouncements } from '../data/announcements';

const AnnouncementContext = createContext(null);

export function AnnouncementProvider({ children }) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);

  function addAnnouncement(data) {
    const newItem = {
      id: 'a' + Date.now().toString(),
      readBy: [],
      ...data,
    };
    setAnnouncements((prev) => [newItem, ...prev]);
    return newItem;
  }

  function deleteAnnouncement(id) {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }

  // Bir duyuruyu bir çalışan açtığında "okundu" olarak işaretliyoruz.
  // readBy, o duyuruyu okumuş çalışanların id listesi.
  function markAsRead(id, employeeId) {
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === id && !a.readBy.includes(employeeId)
          ? { ...a, readBy: [...a.readBy, employeeId] }
          : a
      )
    );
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
