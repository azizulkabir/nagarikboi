"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Notice, Spinner } from "@/components/ui";
import { claimSuperAdmin, superAdminExists } from "@/lib/api";
import { errorMessage } from "@/lib/format";

/**
 * Shown to a signed-in non-admin at /admin. If the site has no super admin
 * yet, the first person can claim the role (one time only, enforced by rules).
 */
export function SuperAdminSetup() {
  const { user, profile } = useAuth();
  const [exists, setExists] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const { t } = useLang();

  useEffect(() => {
    superAdminExists().then(setExists).catch(() => setExists(true));
  }, []);

  if (exists === null) return <div className="nb-container"><Spinner /></div>;

  if (exists) {
    return (
      <div className="nb-container nb-narrow">
        <Notice tone="error">{t("এই পাতাটি শুধু অ্যাডমিনদের জন্য। অ্যাডমিন হতে চাইলে সুপার অ্যাডমিনের সঙ্গে যোগাযোগ করুন।", "This page is for admins only. To become an admin, contact the super admin.")}</Notice>
        <div style={{ marginTop: 16 }}><Link className="button button-ghost" href="/">{t("হোমে ফিরুন", "Back to home")}</Link></div>
      </div>
    );
  }

  return (
    <div className="nb-container nb-narrow">
      <div className="nb-card">
        <h2>{t("সুপার অ্যাডমিন সেটআপ", "Super admin setup")}</h2>
        <p className="nb-muted" style={{ lineHeight: 1.9 }}>
          {t("এই ওয়েবসাইটে এখনো কোনো সুপার অ্যাডমিন নেই। সেটআপ কোড দিয়ে নিচের বোতাম চাপলে আপনার অ্যাকাউন্ট", "This site has no super admin yet. Enter the setup code and press the button below to make your account")} (<b>{profile?.email ?? user?.email}</b>) {t("সুপার অ্যাডমিন হবে।", "the super admin.")}
          {t("এটি শুধু একবারই করা যায় — পরে সুপার অ্যাডমিন অন্যদের অ্যাডমিন বানাতে পারবেন।", "This can only be done once — the super admin can then make others admins.")}
        </p>
        {error && <Notice tone="error">{error}</Notice>}
        <label className="nb-field" style={{ margin: "16px 0" }}>
          <span className="nb-field-label">{t("সেটআপ কোড", "Setup code")}</span>
          <input value={code} onChange={(e) => setCode(e.target.value)} className="nb-input" placeholder="NB-XXXXX-XXXXX-XXXXX-XXXXX" autoComplete="off" />
        </label>
        <button className="button button-clay" disabled={busy || !user || !profile || code.trim().length < 10}
          onClick={async () => {
            if (!user) return;
            setBusy(true);
            setError("");
            try { await claimSuperAdmin(user.uid, code); } catch (e) { setError((e as { code?: string })?.code === "permission-denied" ? t("সেটআপ কোড সঠিক নয়।", "The setup code is not correct.") : errorMessage(e)); } finally { setBusy(false); }
          }}>
          {busy ? t("অপেক্ষা করুন…", "Please wait…") : t("আমাকে সুপার অ্যাডমিন করুন", "Make me super admin")}
        </button>
      </div>
    </div>
  );
}
