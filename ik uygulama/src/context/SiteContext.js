import React, { createContext, useContext, useState } from 'react';
import { sites as initialSites } from '../data/sites';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [sites, setSites] = useState(initialSites);

  function getSiteById(id) {
    return sites.find((s) => s.id === id) || null;
  }

  function addSite(data) {
    const newSite = { id: 's' + Date.now().toString(), ...data };
    setSites((prev) => [...prev, newSite]);
    return newSite;
  }

  function updateSite(id, updates) {
    setSites((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }

  function deleteSite(id) {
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
