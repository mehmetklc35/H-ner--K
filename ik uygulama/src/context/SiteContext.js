import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { mapSiteFromApi, mapSiteToApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const { token } = useAuth();
  const [sites, setSites] = useState([]);

  useEffect(() => {
    if (token) {
      refreshSites();
    } else {
      setSites([]);
    }
  }, [token]);

  async function refreshSites() {
    try {
      const data = await apiRequest('/sites/', { token });
      setSites(data.map(mapSiteFromApi));
    } catch (e) {
      console.log('Şantiyeler alınamadı:', e.message);
    }
  }

  function getSiteById(id) {
    return sites.find((s) => s.id === id) || null;
  }

  async function addSite(data) {
    const created = await apiRequest('/sites/', {
      method: 'POST',
      token,
      body: mapSiteToApi(data),
    });
    const mapped = mapSiteFromApi(created);
    setSites((prev) => [...prev, mapped]);
    return mapped;
  }

  async function updateSite(id, updates) {
    const updated = await apiRequest(`/sites/${id}`, {
      method: 'PUT',
      token,
      body: mapSiteToApi(updates),
    });
    const mapped = mapSiteFromApi(updated);
    setSites((prev) => prev.map((s) => (s.id === id ? mapped : s)));
    return mapped;
  }

  async function deleteSite(id) {
    await apiRequest(`/sites/${id}`, { method: 'DELETE', token });
    setSites((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <SiteContext.Provider value={{ sites, getSiteById, addSite, updateSite, deleteSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSites() {
  return useContext(SiteContext);
}
