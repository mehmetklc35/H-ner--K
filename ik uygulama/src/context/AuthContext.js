// REACT CONTEXT NEDİR? (web'den bildiğin React ile aynı kavram, native'e özgü değil)
// "Kim giriş yapmış" bilgisini her ekrana tek tek prop olarak taşımak yerine,
// uygulamanın en tepesinde bir "kutu" oluşturup, altındaki her ekranın
// bu kutuya useAuth() ile doğrudan erişmesini sağlıyoruz.
//
// Şu an backend olmadığı için "giriş" işlemini mock/employees.js listesindeki
// e-postalarla eşleştirerek simüle ediyoruz. İleride burada gerçek bir API
// çağrısı (fetch/axios) olacak ama diğer ekranlar hiç değişmeyecek —
// sadece login() fonksiyonunun İÇİ değişecek.

import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  // Artık employees.js'i doğrudan içeri almıyoruz — bunun yerine login()
  // çağrılırken güncel çalışan listesi dışarıdan (EmployeeContext'ten) veriliyor.
  // Böylece admin'in az önce eklediği yeni bir çalışan da hemen giriş yapabiliyor.
  function login(email, password, employeesList) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const found = employeesList.find(
          (e) => e.email.toLowerCase() === email.trim().toLowerCase()
        );

        if (!found) {
          reject(new Error('Bu e-posta ile kayıtlı bir çalışan bulunamadı.'));
          return;
        }
        if (password.length < 4) {
          reject(new Error('Şifre en az 4 karakter olmalı.'));
          return;
        }

        setCurrentUser(found);
        resolve(found);
      }, 700); // sahte ağ gecikmesi
    });
  }

  function logout() {
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Ekranlarda "const { currentUser, logout } = useAuth();" diye kullanacağız.
export function useAuth() {
  return useContext(AuthContext);
}
