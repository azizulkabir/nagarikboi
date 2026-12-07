"use client";

import { useLang } from "@/lib/i18n";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BookCard } from "@/components/BookCard";
import { SearchIcon } from "@/components/icons";
import { EmptyState, Field, NotConfigured, Spinner, useCategories } from "@/components/ui";
import { publicBooks } from "@/lib/api";
import { bn, normalise } from "@/lib/format";
import type { Book } from "@/lib/types";

type Sort = "new" | "title" | "year-desc" | "year-asc";

export function Catalogue() {
  const { configured } = useAuth();
  const { t } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { categories } = useCategories();
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState("");

  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const author = params.get("author") ?? "";
  const year = params.get("year") ?? "";
  const status = params.get("status") ?? "";
  const sort = (params.get("sort") as Sort) ?? "new";
  const [text, setText] = useState(q);

  useEffect(() => setText(q), [q]);

  useEffect(() => {
    if (!configured) return;
    publicBooks().then(setBooks).catch((e) => setError(String(e?.message ?? e)));
  }, [configured]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  // Debounced free-text search.
  useEffect(() => {
    const t = setTimeout(() => {
      if (text !== q) setParam("q", text.trim());
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const authors = useMemo(
    () => [...new Set((books ?? []).map((b) => b.author).filter(Boolean))].sort((a, b) => a.localeCompare(b, "bn")),
    [books],
  );
  const years = useMemo(
    () => [...new Set((books ?? []).map((b) => b.publishedYear).filter((y): y is number => !!y))].sort((a, b) => b - a),
    [books],
  );

  const results = useMemo(() => {
    const words = normalise(q).split(" ").filter(Boolean);
    let list = (books ?? []).filter((b) => {
      if (category && b.categoryId !== category) return false;
      if (author && b.author !== author) return false;
      if (year && String(b.publishedYear ?? "") !== year) return false;
      if (status === "available" && !(b.status === "available" && !b.pendingRequestId)) return false;
      if (words.length) {
        const hay = b.searchText || normalise(`${b.title} ${b.author} ${b.publishedYear ?? ""}`);
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title, "bn");
      if (sort === "year-desc") return (b.publishedYear ?? 0) - (a.publishedYear ?? 0);
      if (sort === "year-asc") return (a.publishedYear ?? 9999) - (b.publishedYear ?? 9999);
      return (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);
    });
    return list;
  }, [books, q, category, author, year, status, sort]);

  if (!configured) return <NotConfigured />;
  const hasFilters = q || category || author || year || status;

  return (
    <div className="nb-catalogue">
      <aside className="nb-filters" aria-label={t("বই ফিল্টার", "Book filters")}>
        <h3>{t("খুঁজুন ও বাছাই করুন", "Search and filter")}</h3>
        <div className="nb-search">
          <SearchIcon />
          <input className="nb-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("নাম, লেখক, সাল…", "Title, author, year…")} aria-label={t("বই খুঁজুন", "Find books")} />
        </div>
        <Field label={t("ক্যাটাগরি", "Category")}>
          <select className="nb-select" value={category} onChange={(e) => setParam("category", e.target.value)}>
            <option value="">{t("সব ক্যাটাগরি", "All categories")}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label={t("লেখক", "Author")}>
          <select className="nb-select" value={author} onChange={(e) => setParam("author", e.target.value)}>
            <option value="">{t("সব লেখক", "All authors")}</option>
            {authors.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </Field>
        <Field label={t("প্রকাশের সাল", "Year published")}>
          <select className="nb-select" value={year} onChange={(e) => setParam("year", e.target.value)}>
            <option value="">{t("যেকোনো সাল", "Any year")}</option>
            {years.map((y) => <option key={y} value={y}>{bn(y)}</option>)}
          </select>
        </Field>
        <label className="nb-row nb-small" style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={status === "available"} onChange={(e) => setParam("status", e.target.checked ? "available" : "")} />
          {t("শুধু এখনই সংগ্রহযোগ্য বই", "Only books available now")}
        </label>
        {hasFilters && (
          <button className="button button-ghost button-sm" onClick={() => router.replace(pathname, { scroll: false })}>{t("সব ফিল্টার মুছুন", "Clear all filters")}</button>
        )}
      </aside>

      <div>
        <div className="nb-results-bar">
          <span>{books === null ? t("বই লোড হচ্ছে…", "Loading books…") : t(`${bn(results.length)}টি বই পাওয়া গেছে`, `${results.length} books found`)}</span>
          <select className="nb-select" style={{ width: "auto" }} value={sort} onChange={(e) => setParam("sort", e.target.value === "new" ? "" : e.target.value)} aria-label={t("সাজানোর ক্রম", "Sort order")}>
            <option value="new">{t("নতুন আগে", "Newest first")}</option>
            <option value="title">{t("নাম অনুযায়ী", "By title")}</option>
            <option value="year-desc">{t("প্রকাশ: নতুন থেকে পুরনো", "Year: newest to oldest")}</option>
            <option value="year-asc">{t("প্রকাশ: পুরনো থেকে নতুন", "Year: oldest to newest")}</option>
          </select>
        </div>
        {categories.length > 0 && (
          <div className="nb-chips" style={{ marginBottom: 22 }}>
            <button className={`nb-chip ${!category ? "is-active" : ""}`} onClick={() => setParam("category", "")}>{t("সব", "All")}</button>
            {categories.map((c) => (
              <button key={c.id} className={`nb-chip ${category === c.id ? "is-active" : ""}`} onClick={() => setParam("category", c.id)}>{c.name}</button>
            ))}
          </div>
        )}
        {error ? (
          <EmptyState title={t("বই লোড করা যায়নি", "Could not load books")}>{error}</EmptyState>
        ) : books === null ? (
          <Spinner />
        ) : results.length ? (
          <div className="nb-books-grid nb-fade-in">{results.map((b) => <BookCard key={b.id} book={b} />)}</div>
        ) : (
          <EmptyState title={t("কোনো বই পাওয়া যায়নি", "No books found")}>{t("অন্য কোনো নাম, লেখক বা সাল দিয়ে আবার খুঁজে দেখুন।", "Try another title, author or year.")}</EmptyState>
        )}
      </div>
    </div>
  );
}
