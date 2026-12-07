"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { BookMark } from "./icons";

export function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="nb-footer">
      <div className="nb-footer-grid">
        <div className="nb-footer-about">
          <Link className="footer-brand" href="/">
            <span className="footer-mark"><BookMark /></span>
            <span><strong>{t("নাগরিক বই", "Nagarik Boi")}</strong><small>{t("NAGARIK BOI", "নাগরিক বই")}</small></span>
          </Link>
          <p>{t("বই কিনে নয়, বই ভাগ করে পড়ার এক উন্মুক্ত কমিউনিটি। একটি বই — অনেক পাঠক।", "An open community for sharing books, not buying them. One book — many readers.")}</p>
        </div>
        <div>
          <h4>{t("বই", "Books")}</h4>
          <Link href="/books">{t("সব বই", "All books")}</Link>
          <Link href="/categories">{t("ক্যাটাগরি", "Categories")}</Link>
          <Link href="/books?status=available">{t("এখনই সংগ্রহযোগ্য", "Available now")}</Link>
        </div>
        <div>
          <h4>{t("কমিউনিটি", "Community")}</h4>
          <Link href="/contributors">{t("কন্ট্রিবিউটর", "Contributors")}</Link>
          <Link href="/contribute">{t("কন্ট্রিবিউটর হোন", "Become a contributor")}</Link>
          <Link href="/how-it-works">{t("নিয়মাবলী", "How it works")}</Link>
        </div>
        <div>
          <h4>{t("অ্যাকাউন্ট", "Account")}</h4>
          <Link href="/register">{t("অ্যাকাউন্ট খুলুন", "Sign up")}</Link>
          <Link href="/login">{t("লগইন", "Log in")}</Link>
          <Link href="/account">{t("আমার বই", "My books")}</Link>
        </div>
      </div>
      <div className="nb-footer-bottom">
        <span>{t("© ২০২৬ নাগরিক বই. সর্বস্বত্ব সংরক্ষিত।", "© 2026 Nagarik Boi. All rights reserved.")}</span>
        <span>
          Managed by{" "}
          <a href="https://ntecway.com" target="_blank" rel="noopener noreferrer" className="nb-ntecway">Ntecway</a>
        </span>
      </div>
    </footer>
  );
}
