import React, { createContext, useCallback, useContext, useState } from 'react';
import zhCN from './locales/zh-CN';
import enUS from './locales/en-US';

const translations = { 'zh-CN': zhCN, 'en-US': enUS };

export const SUPPORTED_LANGUAGES = {
  'zh-CN': { name: '中文', flag: '🇨🇳' },
  'en-US': { name: 'English', flag: '🇺🇸' },
};

const LanguageContext = createContext(null);
const STORAGE_KEY = 'extendustry-language';

const readInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && translations[saved]) return saved;
  } catch (error) {
    console.error('Failed to read language:', error);
  }
  return (navigator.language || '').startsWith('zh') ? 'zh-CN' : 'en-US';
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(readInitialLanguage);

  const setLanguage = useCallback((next) => {
    if (!translations[next]) return;
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  }, []);

  // 按 a.b.c 取文案，支持 {{name}} 占位符
  const t = useCallback(
    (key, params = {}) => {
      const value = key.split('.').reduce((node, part) => (node ? node[part] : undefined), translations[language]);
      if (typeof value !== 'string') return key;
      return Object.entries(params).reduce((text, [name, replacement]) => {
        return text.split(`{{${name}}}`).join(String(replacement));
      }, value);
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
