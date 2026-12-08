"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/components/AuthProvider";
import { Field, Notice, Spinner } from "@/components/ui";
import { faviconHref, getSiteSettings, saveFavicon, uploadSiteIcon } from "@/lib/api";
import { errorMessage } from "@/lib/format";
import { applyFavicon } from "@/components/SiteFavicon";

const DEFAULT_ICON = "/icon.svg";

export default function AdminSettingsPage() {
  const { t } = useLang();
  const { profile } = useAuth();
  const isSuper = profile?.role === "superadmin";
  const [saved, setSaved] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    getSiteSettings()
      .then((s) => { setSaved(s.faviconUrl); setDraft(s.faviconUrl); })
      .catch((e) => { setSaved(""); setError(errorMessage(e)); });
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(""); setDone("");
    try { await fn(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  const onFile = (file?: File) => {
    if (!file) return;
    run(async () => { setDraft(await uploadSiteIcon(file)); });
  };

  const save = (url: string) => run(async () => {
    await saveFavicon(url);
    setSaved(url); setDraft(url);
    applyFavicon(url);
    setDone(url ? t("নতুন ফেভিকন সংরক্ষণ হয়েছে।", "The new favicon is saved.") : t("ডিফল্ট লোগো ফিরিয়ে আনা হয়েছে।", "The default logo is back."));
  });

  return (
    <>
      <div className="nb-admin-head"><div><h1>{t("সাইট সেটিংস", "Site settings")}</h1><span className="nb-muted">{t("পুরো ওয়েবসাইটের জন্য সাধারণ সেটিংস", "General settings for the whole website")}</span></div></div>
      {!isSuper ? (
        <Notice tone="info">{t("এই সেটিংস শুধু সুপার অ্যাডমিন বদলাতে পারেন।", "Only the super admin can change these settings.")}</Notice>
      ) : saved === null ? (
        <Spinner />
      ) : (
        <div className="nb-card nb-form" style={{ maxWidth: 560 }}>
          <h3 style={{ margin: 0 }}>{t("ফেভিকন", "Favicon")}</h3>
          <p className="nb-small nb-muted" style={{ margin: 0 }}>{t("ব্রাউজারের ট্যাবে সাইটের নামের পাশে যে ছোট লোগো দেখায়।", "The small logo shown next to the site name in the browser tab.")}</p>
          <div className="nb-row" style={{ alignItems: "center", gap: 18 }}>
            {[{ label: t("এখন", "Now"), url: saved }, ...(draft !== saved ? [{ label: t("নতুন", "New"), url: draft }] : [])].map((p) => (
              <div key={p.label} style={{ textAlign: "center" }}>
                <img src={p.url ? faviconHref(p.url) : DEFAULT_ICON} alt="" width={64} height={64}
                  style={{ width: 64, height: 64, objectFit: "contain", border: "1px solid var(--line)", borderRadius: 12, background: "#fff", padding: 6 }} />
                <div className="nb-small nb-muted">{p.label}{!p.url ? ` · ${t("ডিফল্ট", "default")}` : ""}</div>
              </div>
            ))}
          </div>
          <Field label={t("নতুন লোগো আপলোড করুন", "Upload a new logo")} hint={t("বর্গাকার ছবি ভালো দেখায়। SVG, PNG, ICO, JPG বা WebP, ২ MB-এর কম।", "Square images look best. SVG, PNG, ICO, JPG or WebP, under 2 MB.")}>
            <input className="nb-input" type="file" accept="image/*,.ico,.svg" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          {done && <Notice tone="ok">{done}</Notice>}
          <div className="nb-row">
            <button type="button" className="button button-primary" disabled={busy || draft === saved} onClick={() => save(draft)}>
              {busy ? t("অপেক্ষা করুন…", "Please wait…") : t("ফেভিকন সংরক্ষণ করুন", "Save favicon")}
            </button>
            {saved && <button type="button" className="button button-ghost" disabled={busy} onClick={() => save("")}>{t("ডিফল্ট লোগোতে ফিরুন", "Use default logo")}</button>}
          </div>
        </div>
      )}
    </>
  );
}
