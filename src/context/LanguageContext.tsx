import React, { createContext, useContext, useState } from 'react';
import { Language } from '../types/temple';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  bi: (en: string | null | undefined, kn: string | null | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'kn' : 'en'));
  };

  const bi = (en: string | null | undefined, kn: string | null | undefined) => {
    if (language === 'kn' && kn && kn.trim()) {
      return kn;
    }
    return en ?? '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, bi }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
