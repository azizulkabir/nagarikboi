"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { ArrowIcon, BookMark, MenuIcon } from "./icons";

export const NAV = [
  { href: "/", label: "হোম" },
  { href: "/books", label: "বইসমূহ" },
  { href: "/categories", label: "ক্যাটাগরি" },
  { href: "/how-it-works", label: "নিয়মাবলী" },
  { href: "/contributors", label: "কন্ট্রিবিউটর" },
  { href: "/about", label: "আমাদের কথা" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, profile, isAdmin, ready } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="nb-header">
      <div className="nb-header-inner">
        <Link className="brand" href="/" aria-label="নাগরিক বই — হোম">
          <span className="brand-mark"><BookMark /></span>
          <span className="brand-copy"><strong>নাগরিক বই</strong><small>NAGARIK BOI</small></span>
        </Link>

        <nav className={`nb-nav ${open ? "is-open" : ""}`} aria-label="প্রধান মেনু">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? "is-active" : ""}>
              {item.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className={`nb-nav-admin ${isActive("/admin") ? "is-active" : ""}`}>অ্যাডমিন প্যানেল</Link>
          )}
          <div className="nb-nav-mobile-actions">
            {user ? (
              <Link className="button button-primary" href="/account">আমার অ্যাকাউন্ট</Link>
            ) : (
              <>
                <Link className="button button-primary" href="/register">অ্যাকাউন্ট খুলুন</Link>
                <Link className="button button-ghost" href="/login">লগইন</Link>
              </>
            )}
          </div>
        </nav>

        <div className="nb-header-actions">
          {!ready ? null : user ? (
            <Link className="header-cta" href="/account">
              <span className="nb-avatar">{(profile?.name || user.email || "?").slice(0, 1).toUpperCase()}</span>
              আমার অ্যাকাউন্ট
            </Link>
          ) : (
            <>
              <Link className="nb-login-link" href="/login">লগইন</Link>
              <Link className="header-cta" href="/register">অ্যাকাউন্ট খুলুন <ArrowIcon /></Link>
            </>
          )}
          <button className="nb-menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="মেনু">
            <MenuIcon open={open} />
          </button>
        </div>
      </div>
    </header>
  );
}
