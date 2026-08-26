// REACT CONTEXT NEDİR? (web'den bildiğin React ile aynı kavram, native'e özgü değil)
// "Kim giriş yapmış" bilgisini her ekrana tek tek prop olarak taşımak yerine,
// uygulamanın en tepesinde bir "kutu" oluşturup, altındaki her ekranın
// bu kutuya useAuth() ile doğrudan erişmesini sağlıyoruz.
//
// ARTIK GERÇEK BİR BACKEND VAR: login() fonksiyonu, Python/FastAPI
// sunucusundaki POST /auth/login endpoint'ine gerçek bir istek atıyor.
// Sunucu, e-posta+şifreyi veritabanındaki (hashlenmiş) şifreyle
// karşılaştırıp bir JWT "token" dönüyor - bunu diğer tüm isteklerde
// (çalışan listesi vb.) "kimliğimiz" olarak kullanıyoruz.

import React, { createContext, useContext, useState } from 'react';
import { apiRequest } from '../api/client';
import { mapEmployeeFromApi } from '../api/mappers';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);

  async function login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: email.trim().toLowerCase(), password },
    });
    // Backend'den gelen "user" objesi snake_case (start_date, site_id vb.) -
    // mapEmployeeFromApi ile uygulamanın beklediği camelCase şekle çeviriyoruz.
    const user = mapEmployeeFromApi(data.user);
    setToken(data.access_token);
    setCurrentUser(user);
    return user;
  }

  function logout() {
    setCurrentUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ currentUser, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Ekranlarda "const { currentUser, token, logout } = useAuth();" diye kullanacağız.
// token, diğer Context'lerin (EmployeeContext vb.) korumalı endpoint'lere
// istek atarken "Authorization: Bearer <token>" başlığında kullanması için var.
export function useAuth() {
  return useContext(AuthContext);
}
