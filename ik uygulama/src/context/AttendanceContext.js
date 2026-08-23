import React, { createContext, useContext, useState } from 'react';
import { attendanceRecords as initialRecords } from '../data/attendance';
import { todayFormatted, nowTimeFormatted } from '../utils/format';

const AttendanceContext = createContext(null);

export function AttendanceProvider({ children }) {
  const [records, setRecords] = useState(initialRecords);

  // En yeni kayıt en üstte görünsün diye ters çeviriyoruz
  // (mock veri kronolojik sırayla eklendiği için).
  function getRecordsForEmployee(employeeId) {
    return records.filter((r) => r.employeeId === employeeId).slice().reverse();
  }

  function getTodayRecord(employeeId) {
    const today = todayFormatted();
    return records.find((r) => r.employeeId === employeeId && r.date === today) || null;
  }

  function checkIn(employeeId, extra = {}) {
    const today = todayFormatted();
    const existing = records.find((r) => r.employeeId === employeeId && r.date === today);
    if (existing) return existing; // aynı gün ikinci kez giriş yapılamaz

    const newRecord = {
      id: 'att' + Date.now().toString(),
      employeeId,
      date: today,
      checkIn: nowTimeFormatted(),
      checkOut: null,
      // extra: { latitude, longitude, distanceMeters, withinSite, siteId, siteName }
      // konum al(a)mazsak bunlar boş kalır, mesai kaydı yine de oluşur.
      ...extra,
    };
    setRecords((prev) => [...prev, newRecord]);
    return newRecord;
  }

  function checkOut(employeeId, extra = {}) {
    const today = todayFormatted();
    setRecords((prev) =>
      prev.map((r) =>
        r.employeeId === employeeId && r.date === today && !r.checkOut
          ? { ...r, checkOut: nowTimeFormatted(), ...extra }
          : r
      )
    );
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
