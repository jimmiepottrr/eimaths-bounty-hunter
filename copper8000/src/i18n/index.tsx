/**
 * I18nProvider — จัดการภาษาปัจจุบัน, รายชื่อภาษา (จาก backend/mock), geo-detect ครั้งแรก
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { dataService } from '../data/service';
import type { LanguageInfo } from '../data/types';
import { setLocale } from '../format';
import {
  DEFAULT_LANG,
  dictFor,
  loadSavedLang,
  localeFor,
  registerDict,
  saveLang,
  setCurrentLang,
  t,
} from './core';
import { detectLang } from './geo';

export { t } from './core';

/** รายชื่อสำรองกรณีโหลดจาก backend ไม่ได้ (3 ภาษา built-in) */
const FALLBACK_LANGS: LanguageInfo[] = [
  { code: 'th', name_native: 'ไทย', enabled: true, built_in: true, sort_order: 1, dict: null },
  { code: 'en', name_native: 'English', enabled: true, built_in: true, sort_order: 2, dict: null },
  { code: 'zh', name_native: '中文(简体)', enabled: true, built_in: true, sort_order: 3, dict: null },
];

type I18nContextValue = {
  lang: string;
  setLang: (code: string) => void;
  languages: LanguageInfo[];
  /** false ระหว่างโหลดรายชื่อภาษา/เดาภาษาครั้งแรก — ปุ่มเลือกภาษาล็อกไว้จนเป็น true */
  langReady: boolean;
  reloadLanguages: () => Promise<void>;
  t: typeof t;
};

/** กันปุ่มภาษาล็อกค้าง ถ้าเน็ตช้ามากหรือปลายทางไม่ตอบ */
const LANG_READY_MAX_MS = 5000;

const I18nContext = createContext<I18nContextValue | null>(null);

const applyLangGlobals = (code: string) => {
  setCurrentLang(code);
  setLocale(localeFor(code));
  document.documentElement.lang = code;
};

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<string>(() => {
    const saved = loadSavedLang();
    const code = saved?.code ?? DEFAULT_LANG;
    applyLangGlobals(code);
    return code;
  });
  const [languages, setLanguages] = useState<LanguageInfo[]>(FALLBACK_LANGS);
  const [langReady, setLangReady] = useState(false);

  const setLang = useCallback((code: string, source: 'user' | 'geo' = 'user') => {
    applyLangGlobals(code);
    saveLang(code, source);
    setLangState(code);
  }, []);

  const reloadLanguages = useCallback(async () => {
    try {
      const list = await dataService.listLanguages();
      list.forEach((l) => {
        if (l.dict) registerDict(l.code, l.dict);
      });
      setLanguages(list);
      return;
    } catch {
      setLanguages(FALLBACK_LANGS);
    }
  }, []);

  // โหลดรายชื่อภาษา + geo-detect ครั้งแรก (ไม่ block การ render)
  useEffect(() => {
    let cancelled = false;
    const readyTimer = setTimeout(() => setLangReady(true), LANG_READY_MAX_MS);
    (async () => {
      let list: LanguageInfo[] = FALLBACK_LANGS;
      try {
        list = await dataService.listLanguages();
        list.forEach((l) => {
          if (l.dict) registerDict(l.code, l.dict);
        });
        if (!cancelled) setLanguages(list);
      } catch {
        /* ใช้ fallback */
      }
      const enabledCodes = list.filter((l) => l.enabled).map((l) => l.code);
      const saved = loadSavedLang();
      let target = saved?.code;
      let source: 'user' | 'geo' = saved?.source ?? 'user';
      if (!target) {
        target = await detectLang();
        source = 'geo';
        // ถ้าผู้ใช้เลือกเองไปแล้วระหว่างรอ (ปุ่มปลดล็อกเพราะครบเวลา) ให้ยึดตามที่เลือก
        const picked = loadSavedLang();
        if (picked) {
          target = picked.code;
          source = picked.source;
        }
      }
      if (!enabledCodes.includes(target)) {
        target = enabledCodes.includes('en')
          ? 'en'
          : enabledCodes.includes('th')
            ? 'th'
            : enabledCodes[0] ?? DEFAULT_LANG;
      }
      if (!cancelled) {
        setLang(target, source);
        setLangReady(true);
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(readyTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({ lang, setLang: (code) => setLang(code, 'user'), languages, langReady, reloadLanguages, t }),
    [lang, setLang, languages, langReady, reloadLanguages],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nContextValue => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n ต้องอยู่ภายใน <I18nProvider>');
  return ctx;
};

export const useT = () => useI18n().t;

type ProductNames = { name_th: string; name_en: string; name_zh?: string | null };

/** ชื่อสินค้าตามภาษา: ไทย/อังกฤษ/จีนใช้ชื่อของตัวเอง · ไม่มีชื่อจีน → อังกฤษ → ไทย · ภาษาอื่นใช้อังกฤษ */
export const productName = (p: ProductNames, lang: string): string => {
  if (lang === 'th') return p.name_th;
  return (lang === 'zh' && p.name_zh) || p.name_en || p.name_th;
};

/** ชื่อรอง: โชว์ชื่ออังกฤษเฉพาะตอนดูภาษาไทย — ภาษาอื่นไม่โชว์ (กันตัวไทยโผล่หน้า EN/中文) */
export const productSubName = (p: ProductNames, lang: string): string =>
  lang === 'th' ? p.name_en : '';

/** ชื่อสินค้าในรายการจอง (backend ส่งมาครบทั้งไทย/อังกฤษ/จีน) */
export const bookingProductName = (
  b: { product_name: string; product_name_en?: string | null; product_name_zh?: string | null },
  lang: string,
): string =>
  productName(
    { name_th: b.product_name, name_en: b.product_name_en ?? '', name_zh: b.product_name_zh },
    lang,
  );
