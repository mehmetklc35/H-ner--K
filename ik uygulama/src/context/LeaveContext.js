// AuthContext ile aynı mantık: izin taleplerini tek bir yerde (state) tutup,
// hem çalışanın "İzinlerim" ekranına hem admin'in "Yönetim" ekranına
// AYNI veriyi, canlı (güncel) şekilde veriyoruz. Admin bir talebi onaylayınca,
// bu state değişir ve onu kullanan her ekran otomatik yeniden çizilir (re-render).

import React, { createContext, useContext, useState } from 'react';
import { leaveRequests as initialRequests } from '../data/leaveRequests';

const LeaveContext = createContext(null);

export function LeaveProvider({ children }) {
  const [requests, setRequests] = useState(initialRequests);

  function updateStatus(id, status) {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  }

  // Çalışan yeni bir izin talebi oluşturduğunda çağrılır.
  // Yeni talep her zaman 'Bekliyor' durumuyla başlar - admin onaylayana/reddedene kadar.
  function createRequest(employeeId, employeeName, data) {
    const newRequest = {
      id: 'l' + Date.now().toString(),
      employeeId,
      employeeName,
      status: 'Bekliyor',
      ...data,
    };
    setRequests((prev) => [newRequest, ...prev]);
    return newRequest;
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
