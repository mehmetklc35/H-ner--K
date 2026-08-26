import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapAttendanceFromApi, mapAttendanceExtraToApi } from '../api/mappers';
import { useAuth } from './AuthContext';
import { todayFormatted } from '../utils/format';

const AttendanceContext = createContext(null);

export function AttendanceProvider({ children }) {
  const { token } = useAuth();
  const [records, setRecords] = useState([]);

  useEffect(() => {
    if (token) {
      refreshRecords();
    } else {
      setRecords([]);
    }
  }, [token]);

  async function refreshRecords() {
    try {
      const data = await apiRequest('/attendance/', { token });
      setRecords(data.map(mapAttendanceFromApi));
    } catch (e) {
      console.log('Mesai kayıtları alınamadı:', e.message);
    }
  }

  // En yeni kayıt en üstte görünsün diye ters çeviriyoruz.
  function getRecordsForEmployee(employeeId) {
    return records.filter((r) => r.employeeId === employeeId).slice().reverse();
  }

  function getTodayRecord(employeeId) {
    const today = todayFormatted();
    return records.find((r) => r.employeeId === employeeId && r.date === today) || null;
  }

  // employeeId parametresi artık kullanılmıyor (backend zaten giriş yapmış
  // kullanıcıyı kendisi biliyor, "başkası adına giriş" yapılamıyor) ama
  // HomeScreen'de kod değişmesin diye imzayı koruyoruz.
  async function checkIn(employeeId, extra = {}) {
    try {
      const created = await apiRequest('/attendance/check-in', {
        method: 'POST',
        token,
        body: mapAttendanceExtraToApi(extra),
      });
      const mapped = mapAttendanceFromApi(created);
      setRecords((prev) => {
        const exists = prev.some((r) => r.id === mapped.id);
        return exists ? prev.map((r) => (r.id === mapped.id ? mapped : r)) : [...prev, mapped];
      });
      return mapped;
    } catch (e) {
      console.log('Giriş kaydedilemedi:', e.message);
      return null;
    }
  }

  async function checkOut(employeeId, extra = {}) {
    try {
      const updated = await apiRequest('/attendance/check-out', {
        method: 'POST',
        token,
        body: mapAttendanceExtraToApi(extra),
      });
      const mapped = mapAttendanceFromApi(updated);
      setRecords((prev) => prev.map((r) => (r.id === mapped.id ? mapped : r)));
      return mapped;
    } catch (e) {
      console.log('Çıkış kaydedilemedi:', e.message);
      return null;
    }
  }

  // Admin'in ana sayfasında "bugün kaç kişi giriş yaptı" özeti için.
  function getTodayCheckedInCount(employeeIds) {
    const today = todayFormatted();
    return records.filter((r) => r.date === today && employeeIds.includes(r.employeeId)).length;
  }

  return (
    <AttendanceContext.Provider
      value={{ records, getRecordsForEmployee, getTodayRecord, checkIn, checkOut, getTodayCheckedInCount }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  return useContext(AttendanceContext);
}
