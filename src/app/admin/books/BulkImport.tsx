"use client";

import { useState } from "react";
import { Notice } from "@/components/ui";
import { createBook, listBooks, listCategories, saveCategory, type BookInput } from "@/lib/api";
import { bn, errorMessage, normalise } from "@/lib/format";
import { useLang } from "@/lib/i18n";
import type { UserProfile } from "@/lib/types";

/**
 * Admin tool: paste a JSON array of books and add them all as library books.
 * Each item: { title, author, categoryName, publishedYear?, publisher?, language?,
 * pages?, isbn?, description?, coverUrl? }. Missing categories are created;
 * books already in the catalogue (same title + author) are skipped.
 */
export function BulkImport({ profile, onDone }: { profile: UserProfile; onDone: () => void }) {
  const { t } = useLang();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    setLog([]);
    let items: Record<string, unknown>[];
    try {
      const parsed = JSON.parse(text);
      items = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      setError(t("JSON সঠিক নয়।", "The JSON is not valid."));
      return;
    }
    setBusy(true);
    const out: string[] = [];
    const push = (line: string) => { out.push(line); setLog([...out]); };
    try {
      const categories = await listCategories();
      const existing = new Set((await listBooks()).map((b) => `${normalise(b.title)}|${normalise(b.author)}`));
      const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
      const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);
      let added = 0;
      for (const item of items) {
        const title = str(item.title);
        const author = str(item.author);
        const categoryName = str(item.categoryName) || "অন্যান্য";
        if (!title || !author) { push(`✗ ${title || "?"} — ${t("নাম বা লেখক নেই", "missing title or author")}`); continue; }
        const key = `${normalise(title)}|${normalise(author)}`;
        if (existing.has(key)) { push(`• ${title} — ${t("আগেই আছে, বাদ দেওয়া হলো", "already listed, skipped")}`); continue; }
        let cat = categories.find((c) => normalise(c.name) === normalise(categoryName));
        if (!cat) {
          const id = (await saveCategory({ name: categoryName, order: categories.length + 1 })) as string;
          cat = { id, name: categoryName, order: categories.length + 1 } as (typeof categories)[number];
          categories.push(cat);
          push(`+ ${t("নতুন ক্যাটাগরি", "New category")}: ${categoryName}`);
        }
        const input: BookInput = {
          title,
          author,
          categoryId: cat.id,
          categoryName: cat.name,
          publishedYear: num(item.publishedYear),
          publisher: str(item.publisher),
          language: str(item.language) || "বাংলা",
          pages: num(item.pages),
          isbn: str(item.isbn),
          description: str(item.description),
          coverUrl: str(item.coverUrl).startsWith("https://res.cloudinary.com/") ? str(item.coverUrl) : "",
        };
        try {
          await createBook(input, profile, "library");
          existing.add(key);
          added += 1;
          push(`✓ ${title}`);
        } catch (e) {
          push(`✗ ${title} — ${errorMessage(e)}`);
        }
      }
      push(t(`মোট ${bn(added)}টি বই যোগ হয়েছে।`, `${added} books added.`));
      onDone();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="nb-card nb-form" style={{ maxWidth: 900 }}>
      <p className="nb-muted nb-small" style={{ margin: 0 }}>
        {t(
          "বইয়ের তালিকা JSON আকারে দিন — প্রতিটিতে title, author, categoryName এবং ইচ্ছেমতো publishedYear, publisher, language, pages, isbn, description, coverUrl (Cloudinary)। সব বই লাইব্রেরির বই হিসেবে যোগ হবে; একই নাম ও লেখকের বই আগে থাকলে বাদ যাবে।",
          "Paste a JSON list of books — each with title, author, categoryName and optionally publishedYear, publisher, language, pages, isbn, description, coverUrl (Cloudinary). All are added as library books; books with the same title and author are skipped.",
        )}
      </p>
      <textarea className="nb-input" rows={10} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false}
        style={{ fontFamily: "ui-monospace, monospace", fontSize: 12 }} placeholder='[{"title": "…", "author": "…", "categoryName": "রাজনীতি"}]' />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="nb-row">
        <button className="button button-primary" disabled={busy || !text.trim()} onClick={run}>
          {busy ? t("যোগ হচ্ছে…", "Adding…") : t("সব বই যোগ করুন", "Add all books")}
        </button>
      </div>
      {log.length > 0 && <pre className="nb-small" data-testid="import-log" style={{ whiteSpace: "pre-wrap", margin: 0 }}>{log.join("\n")}</pre>}
    </div>
  );
}
