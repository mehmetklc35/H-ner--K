import React, { createContext, useContext, useState } from 'react';
import { payslips as initialPayslips } from '../data/payroll';

const PayrollContext = createContext(null);

export function PayrollProvider({ children }) {
  const [payslips] = useState(initialPayslips);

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
