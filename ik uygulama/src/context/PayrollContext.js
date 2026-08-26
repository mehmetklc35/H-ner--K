// Bordrolar salt-okunur - uygulamada "yeni bordro ekle" diye bir özellik
// yok, bu yüzden diğer Context'lere göre daha basit: sadece giriş
// yapıldığında listeyi bir kez çekiyoruz.

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapPayslipFromApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const PayrollContext = createContext(null);

export function PayrollProvider({ children }) {
  const { token } = useAuth();
  const [payslips, setPayslips] = useState([]);

  useEffect(() => {
    if (!token) {
      setPayslips([]);
      return;
    }
    apiRequest('/payslips/', { token })
      .then((data) => setPayslips(data.map(mapPayslipFromApi)))
      .catch((e) => console.log('Bordrolar alınamadı:', e.message));
  }, [token]);

  function getPayslipsForEmployee(employeeId) {
    return payslips.filter((p) => p.employeeId === employeeId);
  }

  return (
    <PayrollContext.Provider value={{ payslips, getPayslipsForEmployee }}>
      {children}
    </PayrollContext.Provider>
  );
}

export function usePayroll() {
  return useContext(PayrollContext);
}
