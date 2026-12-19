import { createContext, useCallback, useEffect, useState } from 'react';
import { settingsService } from '../services/settingsService';

export const SettingsContext = createContext(null);

const FALLBACK_SETTINGS = {
  store_name: 'ShopNow',
  shipping_fee: 30,
  currency: 'MAD',
  contact_email: 'contact@shopnow.ma',
  contact_phone: '+212 5 22 45 67 89',
  contact_address: "120 Boulevard d'Anfa, Casablanca, Maroc",
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await settingsService.getSettings();
      if (data) {
        setSettings(data);
      }
    } catch {
      // Keep fallback settings if backend is temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
