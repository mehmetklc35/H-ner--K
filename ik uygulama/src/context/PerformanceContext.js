import React, { createContext, useContext, useState } from 'react';
import { performanceReviews as initialReviews } from '../data/performanceReviews';

const PerformanceContext = createContext(null);

export function PerformanceProvider({ children }) {
  const [reviews, setReviews] = useState(initialReviews);

  function getReviewsForEmployee(employeeId) {
    return reviews.filter((r) => r.employeeId === employeeId);
  }

  // Admin, bir çalışan için yeni değerlendirme oluşturduğunda çağrılır.
  function addReview(employeeId, data) {
    const newReview = {
      id: 'pr' + Date.now().toString(),
      employeeId,
      ...data,
    };
    // En yeni değerlendirme listenin başında görünsün diye başa ekliyoruz.
    setReviews((prev) => [newReview, ...prev]);
    return newReview;
  }

  return (
    <PerformanceContext.Provider value={{ reviews, getReviewsForEmployee, addReview }}>
      {children}
    </PerformanceContext.Provider>
  );
}

export function usePerformance() {
  return useContext(PerformanceContext);
}
