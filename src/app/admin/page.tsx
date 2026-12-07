"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookCover } from "@/components/BookCover";
import { Spinner } from "@/components/ui";
import { listAllRequests, listBooks, listUsers } from "@/lib/api";
import { bn, daysUntil, formatDate, personName } from "@/lib/format";
import type { Book, ReadRequest, UserProfile } from "@/lib/types";

export default function AdminDashboard() {
  const [books, setBooks] = useState<Book[] | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [requests, setRequests] = useState<ReadRequest[]>([]);
  const { t } = useLang();

  useEffect(() => {
    listBooks().then(setBooks).catch(() => setBooks([]));
    listUsers().then(setUsers).catch(() => {});
    listAllRequests().then(setRequests).catch(() => {});
  }, []);

  const k = useMemo(() => {
    const list = books ?? [];
    return {
      books: list.length,
      library: list.filter((b) => b.ownerType === "library").length,
      contributed: list.filter((b) => b.ownerType === "contributor").length,
      reading: list.filter((b) => b.status === "with_reader").length,
      overdue: list.filter((b) => b.status === "with_reader" && (daysUntil(b.holdUntil) ?? 1) <= 0).length,
      members: users.length,
      contributors: users.filter((u) => u.isContributor).length,
      pending: requests.filter((r) => r.status === "pending").length,
    };
  }, [books, users, requests]);

  if (books === null) return <Spinner />;
  const dueSoon = (books ?? [])
    .filter((b) => b.status === "with_reader")
    .sort((a, b) => (a.holdUntil?.toMillis() ?? 0) - (b.holdUntil?.toMillis() ?? 0))
    .slice(0, 6);

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>{t("ড্যাশবোর্ড", "Dashboard")}</h1><span className="nb-muted">{t("নাগরিক বইয়ের এক নজরে অবস্থা", "Nagarik Boi at a glance")}</span></div>
        <Link className="button button-primary" href="/admin/books?new=1">+ {t("নতুন বই যোগ করুন", "Add a new book")}</Link>
      </div>
      <div className="nb-kpis">
        <div className="nb-kpi"><span>{t("মোট বই", "Total books")}</span><b>{bn(k.books)}</b></div>
        <div className="nb-kpi"><span>{t("লাইব্রেরির বই", "Library books")}</span><b>{bn(k.library)}</b></div>
        <div className="nb-kpi"><span>{t("কন্ট্রিবিউটরের বই", "Contributed books")}</span><b>{bn(k.contributed)}</b></div>
        <div className="nb-kpi"><span>{t("পাঠকের হাতে", "With readers")}</span><b>{bn(k.reading)}</b></div>
        <div className="nb-kpi"><span>{t("৯০ দিন পেরিয়েছে", "Past 90 days")}</span><b>{bn(k.overdue)}</b></div>
        <div className="nb-kpi"><span>{t("অপেক্ষমাণ অনুরোধ", "Pending requests")}</span><b>{bn(k.pending)}</b></div>
        <div className="nb-kpi"><span>{t("সদস্য", "Members")}</span><b>{bn(k.members)}</b></div>
        <div className="nb-kpi"><span>{t("কন্ট্রিবিউটর", "Contributors")}</span><b>{bn(k.contributors)}</b></div>
      </div>
      <div className="nb-grid-2">
        <div className="nb-card">
          <div className="nb-card-title"><h3>{t("শীঘ্রই সময় শেষ হবে", "Due soon")}</h3><Link className="text-link" href="/admin/books?status=with_reader">{t("সব দেখুন", "See all")}</Link></div>
          {dueSoon.length ? (
            <div className="nb-list">
              {dueSoon.map((b) => {
                const left = daysUntil(b.holdUntil) ?? 0;
                return (
                  <div key={b.id} className="nb-row" style={{ gap: 12 }}>
                    <div className="nb-mini-cover" style={{ width: 34, aspectRatio: "3/4", overflow: "hidden", borderRadius: 2 }}><BookCover title={b.title} url={b.coverUrl} width={80} /></div>
                    <div style={{ flex: 1 }}><b>{b.title}</b><div className="nb-small nb-muted">{personName(b.holderName)} · {b.holderArea}</div></div>
                    <span className={`nb-pill ${left <= 0 ? "nb-pill-clay" : "nb-pill-gold"}`}>{left <= 0 ? t("সময় শেষ", "Overdue") : t(`${bn(left)} দিন`, `${left} days`)}</span>
                  </div>
                );
              })}
            </div>
          ) : <p className="nb-muted">{t("এখন কোনো বই পাঠকের হাতে নেই।", "No books are with readers right now.")}</p>}
        </div>
        <div className="nb-card">
          <div className="nb-card-title"><h3>{t("সাম্প্রতিক অনুরোধ", "Recent requests")}</h3><Link className="text-link" href="/admin/requests">{t("সব দেখুন", "See all")}</Link></div>
          {requests.length ? (
            <div className="nb-list">
              {requests.slice(0, 6).map((r) => (
                <div key={r.id} className="nb-row nb-row-between">
                  <div><b>{r.bookTitle}</b><div className="nb-small nb-muted">{r.requesterName} → {personName(r.holderName)} · {formatDate(r.createdAt)}</div></div>
                  <span className={`nb-pill ${r.status === "pending" ? "nb-pill-gold" : ""}`}>{r.status === "pending" ? t("অপেক্ষায়", "Pending") : r.status === "handed_over" ? t("হস্তান্তর", "Handed over") : r.status === "extended" ? t("বাড়ানো", "Extended") : t("বন্ধ", "Closed")}</span>
                </div>
              ))}
            </div>
          ) : <p className="nb-muted">{t("এখনো কোনো অনুরোধ আসেনি।", "No requests yet.")}</p>}
        </div>
      </div>
    </>
  );
}
