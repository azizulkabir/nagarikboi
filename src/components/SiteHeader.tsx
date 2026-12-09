"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { LangToggle, useLang } from "@/lib/i18n";
import { BookMark, MenuIcon } from "./icons";
import { useRequestAlerts } from "@/lib/alerts";
import { bn } from "@/lib/format";

export const NAV = [
  { href: "/", label: "হোম", en: "Home" },
  { href: "/books", label: "বইসমূহ", en: "Books" },
  { href: "/categories", label: "ক্যাটাগরি", en: "Categories" },
  { href: "/how-it-works", label: "নিয়মাবলী", en: "How it works" },
  { href: "/contributors", label: "কন্ট্রিবিউটর", en: "Contributors" },
  { href: "/about", label: "আমাদের কথা", en: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, profile, isAdmin, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const { t } = useLang();
  const alerts = useRequestAlerts();
  const accountHref = alerts.member ? `/account?tab=${alerts.tab}` : "/account";
  const badge = (n: number, label: string) => (n ? <span className="nb-alert" aria-label={label}>{bn(n)}</span> : null);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="nb-header">
      <div className="nb-header-inner">
        <Link className="brand" href="/" aria-label={t("নাগরিক বই — হোম", "Nagarik Boi — Home")}>
          <span className="brand-mark"><BookMark /></span>
          <span className="brand-copy"><strong>{t("নাগরিক বই", "Nagarik Boi")}</strong><small>{t("NAGARIK BOI", "নাগরিক বই")}</small></span>
        </Link>

        <nav className={`nb-nav ${open ? "is-open" : ""}`} aria-label={t("প্রধান মেনু", "Main menu")}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? "is-active" : ""}>
              {t(item.label, item.en)}
            </Link>
          ))}
          {isAdmin && (
            <Link href={alerts.admin ? "/admin/requests" : "/admin"} className={`nb-nav-admin ${isActive("/admin") ? "is-active" : ""}`}>{t("অ্যাডমিন প্যানেল", "Admin panel")}{badge(alerts.admin, t(`লাইব্রেরির ${bn(alerts.admin)}টি অনুরোধ অপেক্ষায়`, `${alerts.admin} library requests open`))}</Link>
          )}
          <div className="nb-nav-mobile-actions">
            {user ? (
              <Link className="button button-primary" href={accountHref}>{t("আমার অ্যাকাউন্ট", "My account")}{badge(alerts.member, t("নতুন অনুরোধের খবর", "Request updates"))}</Link>
            ) : (
              <>
                <Link className="button button-primary" href="/register">{t("অ্যাকাউন্ট খুলুন", "Sign up")}</Link>
                <Link className="button button-ghost" href="/login">{t("লগইন", "Log in")}</Link>
              </>
            )}
          </div>
        </nav>

        <div className="nb-header-actions">
          {!ready ? null : user ? (
            <Link className="header-cta" href={accountHref}>
              <span className="nb-avatar">{(profile?.name || user.email || "?").slice(0, 1).toUpperCase()}</span>
              {t("আমার অ্যাকাউন্ট", "My account")}
              {badge(alerts.member, t(`${bn(alerts.member)}টি অনুরোধের খবর`, `${alerts.member} request updates`))}
            </Link>
          ) : (
            <>
              <Link className="nb-login-link" href="/login">{t("লগইন", "Log in")}</Link>
              <Link className="header-cta" href="/register">{t("অ্যাকাউন্ট খুলুন", "Sign up")}</Link>
            </>
          )}
          <LangToggle />
          <button className="nb-menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t("মেনু", "Menu")}>
            <MenuIcon open={open} />
          </button>
        </div>
      </div>
    </header>
  );
}
