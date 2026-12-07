"use client";

import { useState, type FormEvent } from "react";
import { uploadCover, type BookInput } from "@/lib/api";
import { errorMessage } from "@/lib/format";
import type { Book } from "@/lib/types";
import { BookCover } from "./BookCover";
import { Field, Notice, useCategories } from "./ui";

const LANGS = ["বাংলা", "ইংরেজি", "আরবি", "উর্দু", "হিন্দি", "অন্যান্য"];

export function BookForm({
  initial, onSave, onCancel, submitLabel = "বই সংরক্ষণ করুন",
}: {
  initial?: Book | null;
  onSave: (input: BookInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const { categories } = useCategories();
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
      setError("প্রকাশের সাল সঠিকভাবে লিখুন (যেমন ২০১৯)।");
      return;
    }
    const p = pages.trim() ? Number(pages.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))) : null;
    const cat = categories.find((c) => c.id === categoryId);
    if (!cat) {
      setError("একটি ক্যাটাগরি বেছে নিন।");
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
        <div className="nb-cover-preview"><BookCover title={title || "বইয়ের নাম"} author={author} url={coverUrl} /></div>
        <div className="nb-stack">
          <Field label="প্রচ্ছদের ছবি" hint="JPG/PNG/WebP ছবি। আপলোডের আগে ছবি ছোট করে নেওয়া হবে।">
            <input className="nb-input" type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} disabled={uploading} />
          </Field>
          {uploading && <span className="nb-small nb-muted">ছবি আপলোড হচ্ছে…</span>}
          {coverUrl && <button type="button" className="button button-ghost button-sm" onClick={() => setCoverUrl("")}>ছবি সরান</button>}
        </div>
      </div>
      <div className="nb-grid-2">
        <Field label="বইয়ের নাম *"><input className="nb-input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} /></Field>
        <Field label="লেখকের নাম *"><input className="nb-input" value={author} onChange={(e) => setAuthor(e.target.value)} required maxLength={200} /></Field>
        <Field label="ক্যাটাগরি *">
          <select className="nb-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">— বেছে নিন —</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="প্রকাশের সাল"><input className="nb-input" value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" placeholder="যেমন ২০১৯" /></Field>
        <Field label="প্রকাশনী"><input className="nb-input" value={publisher} onChange={(e) => setPublisher(e.target.value)} maxLength={200} /></Field>
        <Field label="ভাষা">
          <select className="nb-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <Field label="পৃষ্ঠা সংখ্যা"><input className="nb-input" value={pages} onChange={(e) => setPages(e.target.value)} inputMode="numeric" /></Field>
        <Field label="ISBN"><input className="nb-input" value={isbn} onChange={(e) => setIsbn(e.target.value)} maxLength={40} /></Field>
      </div>
      <Field label="বইয়ের সংক্ষিপ্ত পরিচিতি"><textarea className="nb-textarea" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={3000} /></Field>
      {!categories.length && <Notice tone="warn">এখনো কোনো ক্যাটাগরি নেই। অ্যাডমিন প্যানেল থেকে আগে ক্যাটাগরি যোগ করতে হবে।</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {saved && <Notice tone="ok">বইটি সংরক্ষণ করা হয়েছে।</Notice>}
      <div className="nb-row">
        <button className="button button-primary" disabled={busy || uploading}>{busy ? "সংরক্ষণ হচ্ছে…" : submitLabel}</button>
        {onCancel && <button type="button" className="button button-ghost" onClick={onCancel}>বাতিল</button>}
      </div>
    </form>
  );
}
