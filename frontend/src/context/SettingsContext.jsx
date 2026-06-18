import { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE } from '../lib/api';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({
    platform_name: 'Synapse',
    support_email: '',
    appearance: { primary_color: '#667eea', logo_url: null },
  }));

  useEffect(() => {
    fetch(`${API_BASE}/api/settings/public`)
      .then(r => r.json())
      .then(data => {
        if (data && data.platform_name) {
          setSettings(prev => ({
            ...prev,
            platform_name: data.platform_name,
            support_email: data.support_email || '',
            appearance: data.appearance || prev.appearance,
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
