import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import zhCN from './locales/zh-CN';
import enUS from './locales/en-US';

type TranslationNode = { [key: string]: string | TranslationNode };

export type Translator = (key: string, params?: Record<string, string | number>) => string;

const translations: Record<string, TranslationNode> = {
  'zh-CN': zhCN as TranslationNode,
  'en-US': enUS as TranslationNode,
};

export const SUPPORTED_LANGUAGES: Record<string, { name: string; flag: string }> = {
  'zh-CN': { name: '中文', flag: '🇨🇳' },
  'en-US': { name: 'English', flag: '🇺🇸' },
};

interface LanguageContextValue {
  language: string;
  setLanguage: (language: string) => void;
  t: Translator;
  supportedLanguages: typeof SUPPORTED_LANGUAGES;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'extendustry-language';

const readInitialLanguage = (): string => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && translations[saved]) return saved;
  } catch (error) {
    console.error('Failed to read language:', error);
  }
  return (navigator.language || '').startsWith('zh') ? 'zh-CN' : 'en-US';
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState(readInitialLanguage);

  const setLanguage = useCallback((next: string) => {
    if (!translations[next]) return;
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  }, []);

  // 按 a.b.c 取文案，支持 {{name}} 占位符
  const t = useCallback<Translator>(
    (key, params = {}) => {
      let node: string | TranslationNode | undefined = translations[language];

      for (const part of key.split('.')) {
        if (node && typeof node === 'object') {
          node = node[part];
        } else {
          node = undefined;
          break;
        }
      }

      if (typeof node !== 'string') return key;

      return Object.entries(params).reduce((text, [name, replacement]) => {
        return text.split(`{{${name}}}`).join(String(replacement));
      }, node);
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
