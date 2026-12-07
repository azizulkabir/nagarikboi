"use client";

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
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!profile) return <Notice tone="warn">প্রোফাইল লোড হচ্ছে…</Notice>;

  if (profile.isContributor) {
    return (
      <div className="nb-card nb-center">
        <span className="nb-empty-icon">✳</span>
        <h2>আপনি একজন কন্ট্রিবিউটর</h2>
        <p className="nb-muted">আপনার কন্ট্রিবিউটর আইডি: <b>@{profile.contributorUsername}</b></p>
        <div className="nb-row nb-row-center">
          <Link className="button button-primary" href="/account?tab=uploads">আমার বই আপলোড করুন</Link>
        </div>
      </div>
    );
  }

  if (!profileComplete(profile)) {
    return (
      <div className="nb-card">
        <Notice tone="warn">কন্ট্রিবিউটর হওয়ার আগে প্রোফাইলে মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন।</Notice>
        <div style={{ marginTop: 16 }}><Link className="button button-primary" href="/account?tab=profile">প্রোফাইল সম্পূর্ণ করুন</Link></div>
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
      <h2>কন্ট্রিবিউটর আইডি তৈরি করুন</h2>
      <Field label="ইউজারনেম" hint="ইংরেজি ছোট হাতের অক্ষর, সংখ্যা বা _ ব্যবহার করুন (৩–৩০ অক্ষর)। এটি পরে বদলানো যাবে না।">
        <div className="nb-search">
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }}>@</span>
          <input className="nb-input" style={{ paddingLeft: 32 }} value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="যেমন: rahim_library" required />
        </div>
      </Field>
      {error && <Notice tone="error">{error}</Notice>}
      <button className="button button-primary" disabled={busy}>{busy ? "তৈরি হচ্ছে…" : "কন্ট্রিবিউটর হোন"}</button>
    </form>
  );
}
