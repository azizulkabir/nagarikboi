"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, updateProfile as setAuthName,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createProfile } from "@/lib/api";
import { errorMessage } from "@/lib/format";
import { useAuth } from "./AuthProvider";
import { Field, Notice, NotConfigured } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/account";
  const { configured, user, ready } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const { t, lang } = useLang();

  useEffect(() => {
    if (ready && user) router.replace(next.startsWith("/") ? next : "/account");
  }, [ready, user, next, router]);

  if (!configured) return <NotConfigured />;

  const wrap = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    wrap(async () => {
      if (mode === "register") {
        if (name.trim().length < 2) throw new Error(t("আপনার পুরো নাম লিখুন।", "Please enter your full name."));
        const cred = await createUserWithEmailAndPassword(auth(), email.trim(), password);
        await setAuthName(cred.user, { displayName: name.trim() });
        await createProfile(cred.user.uid, { name: name.trim(), email: cred.user.email ?? email.trim() });
      } else {
        const cred = await signInWithEmailAndPassword(auth(), email.trim(), password);
        await createProfile(cred.user.uid, { name: cred.user.displayName ?? email.split("@")[0], email: cred.user.email ?? "" });
      }
    });
  };

  const google = () =>
    wrap(async () => {
      const cred = await signInWithPopup(auth(), new GoogleAuthProvider());
      await createProfile(cred.user.uid, {
        name: cred.user.displayName ?? (cred.user.email ?? "reader").split("@")[0],
        email: cred.user.email ?? "",
      });
    });

  const reset = () =>
    wrap(async () => {
      if (!email.trim()) throw new Error(t("আগে আপনার ইমেইল লিখুন।", "Enter your email first."));
      await sendPasswordResetEmail(auth(), email.trim());
      setInfo(t("পাসওয়ার্ড রিসেটের লিংক আপনার ইমেইলে পাঠানো হয়েছে।", "A password reset link has been sent to your email."));
    });

  return (
    <form className="nb-form" onSubmit={submit}>
      <div>
        <div className="section-kicker"><span className="eyebrow-line" /> {mode === "login" ? t("আবার স্বাগতম", "Welcome back") : t("বিনামূল্যে যোগ দিন", "Join for free")}</div>
        <h1>{mode === "login" ? t("লগইন করুন", "Log in") : t("অ্যাকাউন্ট খুলুন", "Create an account")}</h1>
        <p className="nb-muted" style={{ margin: 0 }}>
          {mode === "login" ? t("অ্যাকাউন্ট নেই? ", "No account? ") : t("আগেই অ্যাকাউন্ট আছে? ", "Already have an account? ")}
          <Link className="text-link" href={mode === "login" ? "/register" : "/login"}>{mode === "login" ? t("নতুন অ্যাকাউন্ট খুলুন", "Create one") : t("লগইন করুন", "Log in")}</Link>
        </p>
      </div>
      <button type="button" className="button button-ghost button-block" onClick={google} disabled={busy}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12Z"/></svg>
        {lang === "en" ? (mode === "login" ? "Log in with Google" : "Continue with Google") : `Google দিয়ে ${mode === "login" ? "লগইন" : "শুরু"} করুন`}
      </button>
      <div className="nb-divider">{t("অথবা ইমেইল দিয়ে", "or with email")}</div>
      {mode === "register" && (
        <Field label={t("আপনার নাম", "Your name")}><input className="nb-input" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></Field>
      )}
      <Field label={t("ইমেইল", "Email")}><input className="nb-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></Field>
      <Field label={t("পাসওয়ার্ড", "Password")} hint={mode === "register" ? t("অন্তত ৬ অক্ষর", "At least 6 characters") : undefined}>
        <input className="nb-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} />
      </Field>
      {error && <Notice tone="error">{error}</Notice>}
      {info && <Notice tone="ok">{info}</Notice>}
      <button className="button button-primary button-block" disabled={busy}>
        {busy ? t("অপেক্ষা করুন…", "Please wait…") : mode === "login" ? t("লগইন", "Log in") : t("অ্যাকাউন্ট খুলুন", "Create account")}
      </button>
      {mode === "login" && (
        <button type="button" className="text-link" style={{ background: "none", border: 0, cursor: "pointer", fontFamily: "inherit" }} onClick={reset}>{t("পাসওয়ার্ড ভুলে গেছেন?", "Forgot password?")}</button>
      )}
    </form>
  );
}

export function AuthArt() {
  const { t, lang } = useLang();
  return (
    <div className="nb-auth-art">
      <div className="community-pattern" aria-hidden="true" />
      <div style={{ position: "relative" }}>
        <div className="section-kicker light-kicker">{t("নাগরিক বই", "Nagarik Boi")}</div>
        {lang === "en" ? <h2>One book.<br /><em>Many readers,</em><br />many stories.</h2> : <h2>একটি বই।<br /><em>অনেক পাঠকের</em><br />অনেক গল্প।</h2>}
        <p>{t("বিনামূল্যে বই সংগ্রহ করুন, ৯০ দিন পড়ুন, তারপর পরের পাঠকের হাতে তুলে দিন।", "Collect books for free, read for 90 days, then pass them on to the next reader.")}</p>
      </div>
    </div>
  );
}
