// ARTIK ÇALIŞAN VERİSİ GERÇEK BİR VERİTABANINDA. Bu Context, sayfa
// açıldığında (kullanıcı giriş yaptığında) backend'den çalışan listesini
// çekiyor, ekleme/düzenleme/silme işlemlerini gerçek API çağrılarıyla
// yapıyor. Diğer ekranlar (EmployeesScreen, EmployeeFormScreen vb.) HİÇ
// değişmedi - hepsi hâlâ "employees", "addEmployee()" vb. kullanıyor,
// sadece bunların İÇİ artık gerçek ağ isteklerine bağlı.

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapEmployeeFromApi, mapEmployeeToApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const EmployeeContext = createContext(null);

export function EmployeeProvider({ children }) {
  const { token } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  // token değiştiğinde (giriş/çıkış) listeyi yeniden çekiyoruz.
  // Çıkış yapılınca token null olur, listeyi de temizliyoruz.
  useEffect(() => {
    if (token) {
      refreshEmployees();
    } else {
      setEmployees([]);
    }
  }, [token]);

  async function refreshEmployees() {
    setLoading(true);
    try {
      const data = await apiRequest('/employees/', { token });
      setEmployees(data.map(mapEmployeeFromApi));
    } catch (e) {
      console.log('Çalışanlar alınamadı:', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function addEmployee(data) {
    const created = await apiRequest('/employees/', {
      method: 'POST',
      token,
      body: { ...mapEmployeeToApi(data), password: data.password },
    });
    const mapped = mapEmployeeFromApi(created);
    setEmployees((prev) => [...prev, mapped]);
    return mapped;
  }

  async function updateEmployee(id, updates) {
    const updated = await apiRequest(`/employees/${id}`, {
      method: 'PUT',
      token,
      body: mapEmployeeToApi(updates),
    });
    const mapped = mapEmployeeFromApi(updated);
    setEmployees((prev) => prev.map((e) => (e.id === id ? mapped : e)));
    return mapped;
  }

  async function deleteEmployee(id) {
    await apiRequest(`/employees/${id}`, { method: 'DELETE', token });
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }

  function getEmployeeById(id) {
    return employees.find((e) => e.id === id);
  }

  return (
    <EmployeeContext.Provider
      value={{ employees, loading, addEmployee, updateEmployee, deleteEmployee, getEmployeeById, refreshEmployees }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  return useContext(EmployeeContext);
}
