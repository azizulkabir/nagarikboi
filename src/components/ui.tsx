"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import { listCategories } from "@/lib/api";
import type { Category } from "@/lib/types";

export function PageHero({ kicker, title, children }: { kicker: ReactNode; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="nb-page-hero">
      <div className="section-kicker"><span className="eyebrow-line" /> {kicker}</div>
      <h1>{title}</h1>
      {children && <div className="nb-page-hero-text">{children}</div>}
    </section>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "ok" | "warn" | "error"; children: ReactNode }) {
  return <div className={`nb-notice nb-notice-${tone}`}>{children}</div>;
}

export function Spinner({ label }: { label?: string }) {
  const { t } = useLang();
  return (
    <div className="nb-spinner" role="status">
      <span className="nb-spinner-dot" />
      <span>{label ?? t("লোড হচ্ছে…", "Loading…")}</span>
    </div>
  );
}

export function NotConfigured() {
  const { t } = useLang();
  return (
    <Notice tone="warn">
      {t("ডেটাবেস সংযোগ এখনো চালু হয়নি। খুব শীঘ্রই বইয়ের তালিকা এখানে দেখা যাবে।", "The database is not connected yet. The book list will appear here soon.")}
    </Notice>
  );
}

/** Renders children only for a signed-in user; otherwise a sign-in prompt. */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { ready, configured, user, isAdmin } = useAuth();
  const { t } = useLang();
  if (!configured) return <div className="nb-container"><NotConfigured /></div>;
  if (!ready) return <div className="nb-container"><Spinner /></div>;
  if (!user) {
    return (
      <div className="nb-container nb-narrow">
        <div className="nb-card nb-center">
          <h2>{t("লগইন প্রয়োজন", "Please log in")}</h2>
          <p className="nb-muted">{t("এই পাতাটি দেখতে আপনার অ্যাকাউন্টে লগইন করুন।", "Log in to your account to see this page.")}</p>
          <div className="nb-row nb-row-center">
            <Link className="button button-primary" href="/login">{t("লগইন", "Log in")}</Link>
            <Link className="button button-ghost" href="/register">{t("অ্যাকাউন্ট খুলুন", "Sign up")}</Link>
          </div>
        </div>
      </div>
    );
  }
  if (admin && !isAdmin) {
    return (
      <div className="nb-container nb-narrow">
        <Notice tone="error">{t("এই পাতাটি শুধু অ্যাডমিনদের জন্য।", "This page is for admins only.")}</Notice>
      </div>
    );
  }
  return <>{children}</>;
}

export function useCategories() {
  const { configured } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(configured);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!configured) return;
    let alive = true;
    listCategories()
      .then((c) => alive && setCategories(c))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [configured, version]);
  return { categories, loading, reload: () => setVersion((v) => v + 1) };
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="nb-field">
      <span className="nb-field-label">{label}</span>
      {children}
      {hint && <span className="nb-field-hint">{hint}</span>}
    </label>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="nb-empty">
      <span className="nb-empty-icon">✳</span>
      <h3>{title}</h3>
      {children && <div className="nb-muted">{children}</div>}
    </div>
  );
}
