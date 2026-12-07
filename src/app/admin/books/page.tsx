"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";
import { SearchIcon } from "@/components/icons";
import { EmptyState, Notice, Spinner, useCategories } from "@/components/ui";
import { adminResetBook, createBook, deleteBook, listBooks, setBookHidden, updateBook } from "@/lib/api";
import { bn, daysUntil, errorMessage, formatDate, normalise } from "@/lib/format";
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

  if (adding || editing) {
    return (
      <>
        <div className="nb-admin-head"><div><h1>{editing ? "বই সম্পাদনা" : "নতুন বই যোগ করুন"}</h1><span className="nb-muted">{editing ? editing.title : "লাইব্রেরির নিজস্ব বই হিসেবে যোগ হবে"}</span></div></div>
        <div className="nb-card" style={{ maxWidth: 900 }}>
          <BookForm
            initial={editing}
            submitLabel={editing ? "পরিবর্তন সংরক্ষণ" : "বই যোগ করুন"}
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
        <div><h1>বই ব্যবস্থাপনা</h1><span className="nb-muted">{books ? `${bn(books.length)}টি বই` : "লোড হচ্ছে…"}</span></div>
        <Link className="button button-primary" href="/admin/books?new=1">+ নতুন বই যোগ করুন</Link>
      </div>
      <div className="nb-row" style={{ marginBottom: 16 }}>
        <div className="nb-search" style={{ flex: "1 1 260px" }}><SearchIcon /><input className="nb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম, লেখক, সাল বা পাঠকের নাম…" /></div>
        <select className="nb-select" style={{ width: "auto" }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">সব ক্যাটাগরি</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="nb-select" style={{ width: "auto" }} value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="">লাইব্রেরি ও কন্ট্রিবিউটর</option><option value="library">লাইব্রেরির বই</option><option value="contributor">কন্ট্রিবিউটরের বই</option>
        </select>
        <select className="nb-select" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">সব অবস্থা</option><option value="available">তাকে আছে</option><option value="with_reader">পাঠকের কাছে</option><option value="pending">অনুরোধ অপেক্ষায়</option><option value="hidden">লুকানো</option>
        </select>
      </div>
      {error && <div style={{ marginBottom: 14 }}><Notice tone="error">{error}</Notice></div>}
      {books === null ? <Spinner /> : list.length ? (
        <div className="nb-table-wrap">
          <table className="nb-table">
            <thead><tr><th>বই</th><th>ক্যাটাগরি</th><th>সাল</th><th>মালিক</th><th>এখন কোথায়</th><th>অবস্থা</th><th>কাজ</th></tr></thead>
            <tbody>
              {list.map((b) => {
                const left = daysUntil(b.holdUntil);
                return (
                  <tr key={b.id} style={b.hidden ? { opacity: .55 } : undefined}>
                    <td><div className="nb-cell-book"><div className="nb-mini-cover"><BookCover title={b.title} url={b.coverUrl} width={80} /></div><div><Link href={`/book?id=${b.id}`}><b>{b.title}</b></Link><div className="nb-small nb-muted">{b.author}</div></div></div></td>
                    <td>{b.categoryName}</td>
                    <td>{b.publishedYear ? bn(b.publishedYear) : "—"}</td>
                    <td>{b.ownerType === "library" ? <span className="nb-pill nb-pill-dark">লাইব্রেরি</span> : <span className="nb-pill">@{b.ownerUsername}</span>}</td>
                    <td><b>{b.holderName}</b><div className="nb-small nb-muted">{b.holderArea}</div></td>
                    <td className="nb-small">
                      {b.hidden ? <span className="nb-pill nb-pill-clay">লুকানো</span>
                        : b.status === "available" ? <span className="nb-pill">তাকে আছে</span>
                        : <span className={`nb-pill ${left !== null && left <= 0 ? "nb-pill-clay" : "nb-pill-gold"}`}>{left !== null && left > 0 ? `${bn(left)} দিন বাকি` : "সময় শেষ"}</span>}
                      {b.status === "with_reader" && <div className="nb-muted">{formatDate(b.holdUntil)}</div>}
                      {b.pendingRequestId && <div style={{ marginTop: 4 }}><span className="nb-pill nb-pill-gold">অনুরোধ: {b.pendingRequesterName}</span></div>}
                    </td>
                    <td>
                      <div className="nb-row" style={{ gap: 6, flexWrap: "nowrap" }}>
                        <button className="button button-ghost button-sm" onClick={() => setEditing(b)}>সম্পাদনা</button>
                        <button className="button button-ghost button-sm" onClick={() => act(() => setBookHidden(b.id, !b.hidden))}>{b.hidden ? "দেখান" : "লুকান"}</button>
                        {b.status === "with_reader" && (
                          <button className="button button-ghost button-sm" onClick={() => act(() => adminResetBook(b), `"${b.title}" বইটি মালিকের কাছে ফেরত এসেছে হিসেবে চিহ্নিত করবেন?`)}>ফেরত এসেছে</button>
                        )}
                        <button className="button button-danger button-sm" onClick={() => act(() => deleteBook(b.id), `"${b.title}" বইটি স্থায়ীভাবে মুছে ফেলবেন? এটি আর ফেরানো যাবে না।`)}>মুছুন</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="কোনো বই পাওয়া যায়নি" />}
    </>
  );
}
