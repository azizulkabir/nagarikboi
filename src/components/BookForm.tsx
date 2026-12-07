"use client";

import { useLang } from "@/lib/i18n";
import { useState, type FormEvent } from "react";
import { uploadCover, type BookInput } from "@/lib/api";
import { errorMessage, langName } from "@/lib/format";
import type { Book } from "@/lib/types";
import { BookCover } from "./BookCover";
import { Field, Notice, useCategories } from "./ui";

const LANGS = ["বাংলা", "ইংরেজি", "আরবি", "উর্দু", "হিন্দি", "অন্যান্য"];

export function BookForm({
  initial, onSave, onCancel, submitLabel,
}: {
  initial?: Book | null;
  onSave: (input: BookInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const { categories } = useCategories();
  const { t } = useLang();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [year, setYear] = useState(initial?.publishedYear ? String(initial.publishedYear) : "");
  const [publisher, setPublisher] = useState(initial?.publisher ?? "");
  const [language, setLanguage] = useState(initial?.language ?? "বাংলা");
  const [pages, setPages] = useState(initial?.pages ? String(initial.pages) : "");
  const [isbn, setIsbn] = useState(initial?.isbn ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      setCoverUrl(await uploadCover(file));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    const y = year.trim() ? Number(year.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))) : null;
    if (y !== null && (!Number.isInteger(y) || y < 1000 || y > new Date().getFullYear() + 1)) {
      setError(t("প্রকাশের সাল সঠিকভাবে লিখুন (যেমন ২০১৯)।", "Enter a valid year (e.g. 2019)."));
      return;
    }
    const p = pages.trim() ? Number(pages.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))) : null;
    const cat = categories.find((c) => c.id === categoryId);
    if (!cat) {
      setError(t("একটি ক্যাটাগরি বেছে নিন।", "Choose a category."));
      return;
    }
    setBusy(true);
    try {
      await onSave({
        title, author, categoryId, categoryName: cat.name, publishedYear: y, publisher, language,
        pages: p && Number.isInteger(p) && p > 0 ? p : null, isbn, description, coverUrl,
      });
      setSaved(true);
      if (!initial) {
        setTitle(""); setAuthor(""); setYear(""); setPublisher(""); setPages(""); setIsbn(""); setDescription(""); setCoverUrl("");
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="nb-form" onSubmit={submit}>
      <div className="nb-cover-picker">
        <div className="nb-cover-preview"><BookCover title={title || t("বইয়ের নাম", "Book title")} author={author} url={coverUrl} /></div>
        <div className="nb-stack">
          <Field label={t("প্রচ্ছদের ছবি", "Cover image")} hint={t("JPG/PNG/WebP ছবি। আপলোডের আগে ছবি ছোট করে নেওয়া হবে।", "JPG/PNG/WebP. The image is resized before upload.")}>
            <input className="nb-input" type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} disabled={uploading} />
          </Field>
          {uploading && <span className="nb-small nb-muted">{t("ছবি আপলোড হচ্ছে…", "Uploading image…")}</span>}
          {coverUrl && <button type="button" className="button button-ghost button-sm" onClick={() => setCoverUrl("")}>{t("ছবি সরান", "Remove image")}</button>}
        </div>
      </div>
      <div className="nb-grid-2">
        <Field label={t("বইয়ের নাম *", "Title *")}><input className="nb-input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} /></Field>
        <Field label={t("লেখকের নাম *", "Author *")}><input className="nb-input" value={author} onChange={(e) => setAuthor(e.target.value)} required maxLength={200} /></Field>
        <Field label={t("ক্যাটাগরি *", "Category *")}>
          <select className="nb-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">{t("— বেছে নিন —", "— Choose —")}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label={t("প্রকাশের সাল", "Year published")}><input className="nb-input" value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" placeholder={t("যেমন ২০১৯", "e.g. 2019")} /></Field>
        <Field label={t("প্রকাশনী", "Publisher")}><input className="nb-input" value={publisher} onChange={(e) => setPublisher(e.target.value)} maxLength={200} /></Field>
        <Field label={t("ভাষা", "Language")}>
          <select className="nb-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGS.map((l) => <option key={l} value={l}>{langName(l)}</option>)}
          </select>
        </Field>
        <Field label={t("পৃষ্ঠা সংখ্যা", "Number of pages")}><input className="nb-input" value={pages} onChange={(e) => setPages(e.target.value)} inputMode="numeric" /></Field>
        <Field label="ISBN"><input className="nb-input" value={isbn} onChange={(e) => setIsbn(e.target.value)} maxLength={40} /></Field>
      </div>
      <Field label={t("বইয়ের সংক্ষিপ্ত পরিচিতি", "Short description")}><textarea className="nb-textarea" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={3000} /></Field>
      {!categories.length && <Notice tone="warn">{t("এখনো কোনো ক্যাটাগরি নেই। অ্যাডমিন প্যানেল থেকে আগে ক্যাটাগরি যোগ করতে হবে।", "There are no categories yet. Add categories from the admin panel first.")}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {saved && <Notice tone="ok">{t("বইটি সংরক্ষণ করা হয়েছে।", "Book saved.")}</Notice>}
      <div className="nb-row">
        <button className="button button-primary" disabled={busy || uploading}>{busy ? t("সংরক্ষণ হচ্ছে…", "Saving…") : submitLabel ?? t("বই সংরক্ষণ করুন", "Save book")}</button>
        {onCancel && <button type="button" className="button button-ghost" onClick={onCancel}>{t("বাতিল", "Cancel")}</button>}
      </div>
    </form>
  );
}
