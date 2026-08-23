// LeaveContext ile aynı desen: çalışan listesini paylaşılan bir state'te tutuyoruz.
// Böylece admin bir çalışan ekleyip/düzenleyip/silince, bunu kullanan HER ekran
// (liste, detay, ana sayfa sayaçları, giriş ekranı) otomatik güncelleniyor.

import React, { createContext, useContext, useState } from 'react';
import { employees as initialEmployees } from '../data/employees';

const EmployeeContext = createContext(null);

export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState(initialEmployees);

  function addEmployee(data) {
    // Gerçek bir backend'de id sunucudan gelir; burada basitçe
    // zaman damgasını id olarak kullanıyoruz, demo için yeterli.
    const newEmployee = {
      id: Date.now().toString(),
      role: 'employee',
      ...data,
    };
    setEmployees((prev) => [...prev, newEmployee]);
    return newEmployee;
  }

  function updateEmployee(id, updates) {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  }

  function deleteEmployee(id) {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }

  function getEmployeeById(id) {
    return employees.find((e) => e.id === id);
  }

  return (
    <EmployeeContext.Provider
      value={{ employees, addEmployee, updateEmployee, deleteEmployee, getEmployeeById }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  return useContext(EmployeeContext);
}
