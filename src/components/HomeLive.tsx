"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { publicBooks } from "@/lib/api";
import { bn } from "@/lib/format";
import type { Book } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { BookCard } from "./BookCard";
import { ArrowIcon, SearchIcon } from "./icons";
import { useCategories } from "./ui";

export function HomeSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { t } = useLang();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/books?q=${encodeURIComponent(q.trim())}` : "/books");
  };
  return (
    <form className="nb-home-search" onSubmit={submit} role="search">
      <div className="nb-search nb-search-big">
        <SearchIcon />
        <input className="nb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("বইয়ের নাম, লেখক বা প্রকাশের সাল লিখুন…", "Type a title, author or year…")} aria-label={t("বই খুঁজুন", "Find books")} />
      </div>
      <button className="button button-clay" type="submit">{t("খুঁজুন", "Search")}</button>
    </form>
  );
}

function useBooks() {
  const { configured } = useAuth();
  const [books, setBooks] = useState<Book[] | null>(configured ? null : []);
  useEffect(() => {
    if (!configured) return;
    publicBooks().then(setBooks).catch(() => setBooks([]));
  }, [configured]);
  return books;
}

export function HomeStats() {
  const books = useBooks();
  const stats = useMemo(() => {
    const list = books ?? [];
    return {
      total: list.length,
      available: list.filter((b) => b.status === "available" && !b.pendingRequestId).length,
      reading: list.filter((b) => b.status === "with_reader").length,
      journeys: list.reduce((n, b) => n + (b.timesCollected ?? 0), 0),
    };
  }, [books]);
  const { t } = useLang();
  const show = (n: number) => (books === null ? "—" : bn(n));
  return (
    <section className="nb-stats" aria-label={t("এক নজরে", "At a glance")}>
      <div className="nb-stat"><b>{show(stats.total)}</b><span>{t("মোট বই", "Total books")}</span></div>
      <div className="nb-stat"><b>{show(stats.available)}</b><span>{t("এখনই সংগ্রহযোগ্য", "Available now")}</span></div>
      <div className="nb-stat"><b>{show(stats.reading)}</b><span>{t("পাঠকের হাতে", "With readers")}</span></div>
      <div className="nb-stat"><b>{show(stats.journeys)}</b><span>{t("বার হাতবদল", "Handovers")}</span></div>
    </section>
  );
}

export function HomeLive() {
  const books = useBooks();
  const { categories } = useCategories();
  const { t } = useLang();
  const latest = useMemo(
    () => [...(books ?? [])].sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)).slice(0, 8),
    [books],
  );
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of books ?? []) m.set(b.categoryId, (m.get(b.categoryId) ?? 0) + 1);
    return m;
  }, [books]);

  return (
    <>
      {categories.length > 0 && (
        <section className="nb-section">
          <div className="section-heading">
            <div><div className="section-kicker">{t("ক্যাটাগরি অনুযায়ী", "By category")}</div><h2>{t("যে বিষয়ে ", "Read what ")}<em>{t("পড়তে চান।", "you love.")}</em></h2></div>
            <Link className="text-link" href="/categories">{t("সব ক্যাটাগরি", "All categories")} <span>↗</span></Link>
          </div>
          <div className="nb-cat-grid">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} className="nb-cat-card" href={`/books?category=${c.id}`}>
                <div><b>{c.name}</b><br /><span>{bn(counts.get(c.id) ?? 0)}{t("টি বই", " books")}</span></div>
                <i>→</i>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="nb-section">
        <div className="section-heading">
          <div><div className="section-kicker">{t("নতুন সংযোজন", "Just added")}</div><h2>{t("তাকে উঠেছে ", "New on ")}<em>{t("নতুন বই।", "the shelf.")}</em></h2></div>
          <Link className="button button-primary" href="/books">{t("সব বই দেখুন", "See all books")} <ArrowIcon /></Link>
        </div>
        {books === null ? (
          <div className="nb-books-grid">{Array.from({ length: 4 }, (_, i) => <div key={i} className="nb-book-card" style={{ height: 340, opacity: .5 }} />)}</div>
        ) : latest.length ? (
          <div className="nb-books-grid nb-fade-in">{latest.map((b) => <BookCard key={b.id} book={b} />)}</div>
        ) : (
          <div className="nb-empty"><span className="nb-empty-icon">✳</span><h3>{t("খুব শীঘ্রই বই যোগ হচ্ছে", "Books are coming soon")}</h3><p className="nb-muted">{t("আমাদের অ্যাডমিনরা প্রথম বইগুলো তাকে তুলছেন।", "Our admins are putting the first books on the shelf.")}</p></div>
        )}
      </section>
    </>
  );
}
