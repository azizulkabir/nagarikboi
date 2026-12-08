"use client";

import { useEffect } from "react";
import { faviconHref, getSiteSettings } from "@/lib/api";
import { firebaseReady } from "@/lib/firebase";

const KEY = "nb-favicon";

/** Points every <link rel="icon"> at the given URL; empty restores the built-in logo. */
export function applyFavicon(url: string) {
  if (typeof document === "undefined") return;
  try { if (url) localStorage.setItem(KEY, url); else localStorage.removeItem(KEY); } catch {}
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]');
  links.forEach((l) => {
    if (!l.dataset.default) l.dataset.default = l.href;
    l.href = url ? faviconHref(url) : l.dataset.default;
    if (url) l.removeAttribute("type"); else l.type = "image/svg+xml";
  });
}

/** Loads the favicon chosen by the super admin in site settings. */
export function SiteFavicon() {
  useEffect(() => {
    try { const cached = localStorage.getItem(KEY); if (cached) applyFavicon(cached); } catch {}
    if (!firebaseReady) return;
    getSiteSettings().then((s) => applyFavicon(s.faviconUrl)).catch(() => {});
  }, []);
  return null;
}
