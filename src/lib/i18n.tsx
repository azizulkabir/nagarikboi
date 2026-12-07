"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

/**
 * Two-language support (Bangla / English). Text is written inline as pairs:
 *   const { t } = useLang();  t("বই খুঁজুন", "Find books")
 *   <T bn="বই খুঁজুন" en="Find books" />      (usable inside server components)
 *   tr("…", "…")                              (plain functions, e.g. error messages)
 * The choice is remembered in localStorage.
 */
export type Lang = "bn" | "en";

const STORAGE_KEY = "nb-lang";
let current: Lang = "bn";

export function getLang(): Lang {
  return current;
}

/** Picks the text for the current language (for non-React code). */
export function tr(bn: string, en: string): string {
  return current === "en" ? en : bn;
}

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (bn: string, en: string) => string;
}

const LangContext = createContext<LangState>({
  lang: "bn",
  setLang: () => {},
  t: (bn) => bn,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");

  const apply = useCallback((next: Lang) => {
    current = next;
    document.documentElement.lang = next;
    setLangState(next);
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "bn") apply(saved);
  }, [apply]);

  const setLang = useCallback(
    (next: Lang) => {
      window.localStorage.setItem(STORAGE_KEY, next);
      apply(next);
    },
    [apply],
  );

  const t = useCallback((bn: string, en: string) => (lang === "en" ? en : bn), [lang]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Inline translated text; works inside server components. */
export function T({ bn, en }: { bn: ReactNode; en: ReactNode }) {
  const { lang } = useLang();
  return <>{lang === "en" ? en : bn}</>;
}

/** Small EN | বাং switch. */
export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`nb-lang ${className}`} role="group" aria-label="Language / ভাষা">
      <button type="button" className={lang === "en" ? "is-active" : ""} aria-pressed={lang === "en"} onClick={() => setLang("en")}>
        EN
      </button>
      <button type="button" className={lang === "bn" ? "is-active" : ""} aria-pressed={lang === "bn"} onClick={() => setLang("bn")}>
        বাং
      </button>
    </div>
  );
}
