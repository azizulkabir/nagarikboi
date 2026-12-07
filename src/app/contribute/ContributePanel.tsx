"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Field, Notice, RequireAuth } from "@/components/ui";
import { becomeContributor, profileComplete } from "@/lib/api";
import { errorMessage } from "@/lib/format";

export function ContributePanel() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { profile } = useAuth();
  const { t } = useLang();
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!profile) return <Notice tone="warn">{t("প্রোফাইল লোড হচ্ছে…", "Loading profile…")}</Notice>;

  if (profile.isContributor) {
    return (
      <div className="nb-card nb-center">
        <span className="nb-empty-icon">✳</span>
        <h2>{t("আপনি একজন কন্ট্রিবিউটর", "You are a contributor")}</h2>
        <p className="nb-muted">{t("আপনার কন্ট্রিবিউটর আইডি:", "Your contributor ID:")} <b>@{profile.contributorUsername}</b></p>
        <div className="nb-row nb-row-center">
          <Link className="button button-primary" href="/account?tab=uploads">{t("আমার বই আপলোড করুন", "Upload my books")}</Link>
        </div>
      </div>
    );
  }

  if (!profileComplete(profile)) {
    return (
      <div className="nb-card">
        <Notice tone="warn">{t("কন্ট্রিবিউটর হওয়ার আগে প্রোফাইলে মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন।", "Before becoming a contributor, add your mobile number, district and area to your profile.")}</Notice>
        <div style={{ marginTop: 16 }}><Link className="button button-primary" href="/account?tab=profile">{t("প্রোফাইল সম্পূর্ণ করুন", "Complete your profile")}</Link></div>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await becomeContributor(profile, username);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="nb-card nb-form" onSubmit={submit}>
      <h2>{t("কন্ট্রিবিউটর আইডি তৈরি করুন", "Create your contributor ID")}</h2>
      <Field label={t("ইউজারনেম", "Username")} hint={t("ইংরেজি ছোট হাতের অক্ষর, সংখ্যা বা _ ব্যবহার করুন (৩–৩০ অক্ষর)। এটি পরে বদলানো যাবে না।", "Use lowercase English letters, numbers or _ (3–30 characters). It can't be changed later.")}>
        <div className="nb-search">
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }}>@</span>
          <input className="nb-input" style={{ paddingLeft: 32 }} value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder={t("যেমন: rahim_library", "e.g. rahim_library")} required />
        </div>
      </Field>
      {error && <Notice tone="error">{error}</Notice>}
      <button className="button button-primary" disabled={busy}>{busy ? t("তৈরি হচ্ছে…", "Creating…") : t("কন্ট্রিবিউটর হোন", "Become a contributor")}</button>
    </form>
  );
}
