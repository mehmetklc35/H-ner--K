import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapPerformanceReviewFromApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const PerformanceContext = createContext(null);

export function PerformanceProvider({ children }) {
  const { token } = useAuth();
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (token) {
      refreshReviews();
    } else {
      setReviews([]);
    }
  }, [token]);

  async function refreshReviews() {
    try {
      const data = await apiRequest('/performance-reviews/', { token });
      setReviews(data.map(mapPerformanceReviewFromApi));
    } catch (e) {
      console.log('Değerlendirmeler alınamadı:', e.message);
    }
  }

  function getReviewsForEmployee(employeeId) {
    return reviews.filter((r) => r.employeeId === employeeId);
  }

  // Admin, bir çalışan için yeni değerlendirme oluşturduğunda çağrılır.
  // "reviewedBy" backend'de otomatik (giriş yapmış admin) atandığı için
  // burada göndermiyoruz bile - data.reviewedBy varsa da yok sayılır.
  async function addReview(employeeId, data) {
    const created = await apiRequest('/performance-reviews/', {
      method: 'POST',
      token,
      body: {
        employee_id: Number(employeeId),
        period: data.period,
        scores: data.scores,
        comment: data.comment,
      },
    });
    const mapped = mapPerformanceReviewFromApi(created);
    setReviews((prev) => [mapped, ...prev]);
    return mapped;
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
