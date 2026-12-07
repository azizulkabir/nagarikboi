"use client";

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
  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/books?q=${encodeURIComponent(q.trim())}` : "/books");
  };
  return (
    <form className="nb-home-search" onSubmit={submit} role="search">
      <div className="nb-search nb-search-big">
        <SearchIcon />
        <input className="nb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="বইয়ের নাম, লেখক বা প্রকাশের সাল লিখুন…" aria-label="বই খুঁজুন" />
      </div>
      <button className="button button-clay" type="submit">খুঁজুন</button>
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
  const show = (n: number) => (books === null ? "—" : bn(n));
  return (
    <section className="nb-stats" aria-label="এক নজরে">
      <div className="nb-stat"><b>{show(stats.total)}</b><span>মোট বই</span></div>
      <div className="nb-stat"><b>{show(stats.available)}</b><span>এখনই সংগ্রহযোগ্য</span></div>
      <div className="nb-stat"><b>{show(stats.reading)}</b><span>পাঠকের হাতে</span></div>
      <div className="nb-stat"><b>{show(stats.journeys)}</b><span>বার হাতবদল</span></div>
    </section>
  );
}

export function HomeLive() {
  const books = useBooks();
  const { categories } = useCategories();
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
            <div><div className="section-kicker">ক্যাটাগরি অনুযায়ী</div><h2>যে বিষয়ে <em>পড়তে চান।</em></h2></div>
            <Link className="text-link" href="/categories">সব ক্যাটাগরি <span>↗</span></Link>
          </div>
          <div className="nb-cat-grid">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} className="nb-cat-card" href={`/books?category=${c.id}`}>
                <div><b>{c.name}</b><br /><span>{bn(counts.get(c.id) ?? 0)}টি বই</span></div>
                <i>→</i>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="nb-section">
        <div className="section-heading">
          <div><div className="section-kicker">নতুন সংযোজন</div><h2>তাকে উঠেছে <em>নতুন বই।</em></h2></div>
          <Link className="button button-primary" href="/books">সব বই দেখুন <ArrowIcon /></Link>
        </div>
        {books === null ? (
          <div className="nb-books-grid">{Array.from({ length: 4 }, (_, i) => <div key={i} className="nb-book-card" style={{ height: 340, opacity: .5 }} />)}</div>
        ) : latest.length ? (
          <div className="nb-books-grid nb-fade-in">{latest.map((b) => <BookCard key={b.id} book={b} />)}</div>
        ) : (
          <div className="nb-empty"><span className="nb-empty-icon">✳</span><h3>খুব শীঘ্রই বই যোগ হচ্ছে</h3><p className="nb-muted">আমাদের অ্যাডমিনরা প্রথম বইগুলো তাকে তুলছেন।</p></div>
        )}
      </section>
    </>
  );
}
