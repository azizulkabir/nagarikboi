"use client";

import { BulkImport } from "./BulkImport";
import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";
import { SearchIcon } from "@/components/icons";
import { EmptyState, Notice, Spinner, useCategories } from "@/components/ui";
import { adminResetBook, createBook, deleteBook, listBooks, setBookHidden, updateBook } from "@/lib/api";
import { bn, daysUntil, errorMessage, formatDate, normalise, personName } from "@/lib/format";
import type { Book } from "@/lib/types";

export default function AdminBooksPage() {
  return <Suspense fallback={<Spinner />}><AdminBooks /></Suspense>;
}

function AdminBooks() {
  const { profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { categories } = useCategories();
  const [books, setBooks] = useState<Book[] | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [owner, setOwner] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [editing, setEditing] = useState<Book | null>(null);
  const [error, setError] = useState("");
  const adding = params.get("new") === "1";
  const importing = params.get("import") === "1";
  const { t } = useLang();

  const load = useCallback(() => {
    listBooks().then((l) => setBooks(l.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)))).catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  const list = useMemo(() => {
    const words = normalise(q).split(" ").filter(Boolean);
    return (books ?? []).filter((b) => {
      if (cat && b.categoryId !== cat) return false;
      if (owner && b.ownerType !== owner) return false;
      if (status === "available" && b.status !== "available") return false;
      if (status === "with_reader" && b.status !== "with_reader") return false;
      if (status === "hidden" && !b.hidden) return false;
      if (status === "pending" && !b.pendingRequestId) return false;
      if (words.length && !words.every((w) => (b.searchText ?? "").includes(w) || normalise(b.holderName).includes(w))) return false;
      return true;
    });
  }, [books, q, cat, owner, status]);

  const act = async (fn: () => Promise<void>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError("");
    try { await fn(); load(); } catch (e) { setError(errorMessage(e)); }
  };

  if (!profile) return <Spinner />;

  if (importing) {
    return (
      <>
        <div className="nb-admin-head">
          <div><h1>{t("একসাথে অনেক বই যোগ", "Bulk import")}</h1><span className="nb-muted">{t("JSON তালিকা থেকে লাইব্রেরির বই যোগ করুন", "Add library books from a JSON list")}</span></div>
          <Link className="button button-ghost" href="/admin/books">← {t("বইয়ের তালিকা", "Book list")}</Link>
        </div>
        <BulkImport profile={profile} onDone={load} />
      </>
    );
  }

  if (adding || editing) {
    return (
      <>
        <div className="nb-admin-head"><div><h1>{editing ? t("বই সম্পাদনা", "Edit book") : t("নতুন বই যোগ করুন", "Add a new book")}</h1><span className="nb-muted">{editing ? editing.title : t("লাইব্রেরির নিজস্ব বই হিসেবে যোগ হবে", "Will be added as a library-owned book")}</span></div></div>
        <div className="nb-card" style={{ maxWidth: 900 }}>
          <BookForm
            initial={editing}
            submitLabel={editing ? t("পরিবর্তন সংরক্ষণ", "Save changes") : t("বই যোগ করুন", "Add book")}
            onCancel={() => { setEditing(null); router.replace(pathname); }}
            onSave={async (input) => {
              if (editing) { await updateBook(editing.id, input); setEditing(null); }
              else await createBook(input, profile, "library");
              load();
            }}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>{t("বই ব্যবস্থাপনা", "Books")}</h1><span className="nb-muted">{books ? t(`${bn(books.length)}টি বই`, `${books.length} books`) : t("লোড হচ্ছে…", "Loading…")}</span></div>
        <div className="nb-row" style={{ gap: 8 }}>
          <Link className="button button-ghost" href="/admin/books?import=1">{t("একসাথে যোগ", "Bulk import")}</Link>
          <Link className="button button-primary" href="/admin/books?new=1">+ {t("নতুন বই যোগ করুন", "Add a new book")}</Link>
        </div>
      </div>
      <div className="nb-row" style={{ marginBottom: 16 }}>
        <div className="nb-search" style={{ flex: "1 1 260px" }}><SearchIcon /><input className="nb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("নাম, লেখক, সাল বা পাঠকের নাম…", "Title, author, year or reader…")} /></div>
        <select className="nb-select" style={{ width: "auto" }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">{t("সব ক্যাটাগরি", "All categories")}</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="nb-select" style={{ width: "auto" }} value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="">{t("লাইব্রেরি ও কন্ট্রিবিউটর", "Library & contributors")}</option><option value="library">{t("লাইব্রেরির বই", "Library books")}</option><option value="contributor">{t("কন্ট্রিবিউটরের বই", "Contributed books")}</option>
        </select>
        <select className="nb-select" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t("সব অবস্থা", "All statuses")}</option><option value="available">{t("তাকে আছে", "On the shelf")}</option><option value="with_reader">{t("পাঠকের কাছে", "With a reader")}</option><option value="pending">{t("অনুরোধ অপেক্ষায়", "Request pending")}</option><option value="hidden">{t("লুকানো", "Hidden")}</option>
        </select>
      </div>
      {error && <div style={{ marginBottom: 14 }}><Notice tone="error">{error}</Notice></div>}
      {books === null ? <Spinner /> : list.length ? (
        <div className="nb-table-wrap">
          <table className="nb-table">
            <thead><tr><th>{t("বই", "Book")}</th><th>{t("ক্যাটাগরি", "Category")}</th><th>{t("সাল", "Year")}</th><th>{t("মালিক", "Owner")}</th><th>{t("এখন কোথায়", "Where now")}</th><th>{t("অবস্থা", "Status")}</th><th>{t("কাজ", "Actions")}</th></tr></thead>
            <tbody>
              {list.map((b) => {
                const left = daysUntil(b.holdUntil);
                return (
                  <tr key={b.id} style={b.hidden ? { opacity: .55 } : undefined}>
                    <td><div className="nb-cell-book"><div className="nb-mini-cover"><BookCover title={b.title} url={b.coverUrl} width={80} /></div><div><Link href={`/book?id=${b.id}`}><b>{b.title}</b></Link><div className="nb-small nb-muted">{b.author}</div></div></div></td>
                    <td>{b.categoryName}</td>
                    <td>{b.publishedYear ? bn(b.publishedYear) : "—"}</td>
                    <td>{b.ownerType === "library" ? <span className="nb-pill nb-pill-dark">{t("লাইব্রেরি", "Library")}</span> : <span className="nb-pill">@{b.ownerUsername}</span>}</td>
                    <td><b>{personName(b.holderName)}</b><div className="nb-small nb-muted">{b.holderArea}</div></td>
                    <td className="nb-small">
                      {b.hidden ? <span className="nb-pill nb-pill-clay">{t("লুকানো", "Hidden")}</span>
                        : b.status === "available" ? <span className="nb-pill">{t("তাকে আছে", "On the shelf")}</span>
                        : <span className={`nb-pill ${left !== null && left <= 0 ? "nb-pill-clay" : "nb-pill-gold"}`}>{left !== null && left > 0 ? t(`${bn(left)} দিন বাকি`, `${left} days left`) : t("সময় শেষ", "Overdue")}</span>}
                      {b.status === "with_reader" && <div className="nb-muted">{formatDate(b.holdUntil)}</div>}
                      {b.pendingRequestId && <div style={{ marginTop: 4 }}><span className="nb-pill nb-pill-gold">{t("অনুরোধ:", "Requested by")} {b.pendingRequesterName}</span></div>}
                    </td>
                    <td>
                      <div className="nb-row" style={{ gap: 6, flexWrap: "nowrap" }}>
                        <button className="button button-ghost button-sm" onClick={() => setEditing(b)}>{t("সম্পাদনা", "Edit")}</button>
                        <button className="button button-ghost button-sm" onClick={() => act(() => setBookHidden(b.id, !b.hidden))}>{b.hidden ? t("দেখান", "Show") : t("লুকান", "Hide")}</button>
                        {b.status === "with_reader" && (
                          <button className="button button-ghost button-sm" onClick={() => act(() => adminResetBook(b), t(`"${b.title}" বইটি মালিকের কাছে ফেরত এসেছে হিসেবে চিহ্নিত করবেন?`, `Mark "${b.title}" as returned to its owner?`))}>{t("ফেরত এসেছে", "Returned")}</button>
                        )}
                        <button className="button button-danger button-sm" onClick={() => act(() => deleteBook(b.id), t(`"${b.title}" বইটি স্থায়ীভাবে মুছে ফেলবেন? এটি আর ফেরানো যাবে না।`, `Permanently delete "${b.title}"? This cannot be undone.`))}>{t("মুছুন", "Delete")}</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title={t("কোনো বই পাওয়া যায়নি", "No books found")} />}
    </>
  );
}
