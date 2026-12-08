"use client";

import { useLang } from "@/lib/i18n";
import { useState, type FormEvent } from "react";
import { EmptyState, Field, Notice, Spinner, useCategories } from "@/components/ui";
import { deleteCategory, saveCategory } from "@/lib/api";
import { bn, errorMessage } from "@/lib/format";
import type { Category } from "@/lib/types";

const SUGGESTED = ["উপন্যাস", "গল্প", "কবিতা", "প্রবন্ধ", "ইতিহাস", "মুক্তিযুদ্ধ", "জীবনী", "বিজ্ঞান", "ধর্ম", "শিশু-কিশোর", "আত্মউন্নয়ন", "অনুবাদ"];

export default function AdminCategoriesPage() {
  const { categories, loading, reload } = useCategories();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { t } = useLang();

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await fn(); reload(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    run(async () => {
      await saveCategory({ id: editing?.id, name, order: editing?.order ?? categories.length + 1 });
      setName("");
      setEditing(null);
    });
  };

  const missing = SUGGESTED.filter((s) => !categories.some((c) => c.name === s));

  return (
    <>
      <div className="nb-admin-head"><div><h1>{t("ক্যাটাগরি", "Categories")}</h1><span className="nb-muted">{t("বই সাজানোর বিষয়ভিত্তিক তালিকা", "Subjects used to organise books")}</span></div></div>
      <div className="nb-grid-2" style={{ alignItems: "start" }}>
        <form className="nb-card nb-form" onSubmit={submit}>
          <h3 style={{ margin: 0 }}>{editing ? t("ক্যাটাগরি সম্পাদনা", "Edit category") : t("নতুন ক্যাটাগরি", "New category")}</h3>
          <Field label={t("ক্যাটাগরির নাম", "Category name")}><input className="nb-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required /></Field>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="nb-row">
            <button className="button button-primary" disabled={busy}>{editing ? t("সংরক্ষণ", "Save") : t("যোগ করুন", "Add")}</button>
            {editing && <button type="button" className="button button-ghost" onClick={() => { setEditing(null); setName(""); }}>{t("বাতিল", "Cancel")}</button>}
          </div>
          {missing.length > 0 && !editing && (
            <div>
              <div className="nb-small nb-muted" style={{ marginBottom: 8 }}>{t("দ্রুত যোগ করুন:", "Quick add:")}</div>
              <div className="nb-chips">
                {missing.map((s, i) => (
                  <button type="button" key={s} className="nb-chip" disabled={busy}
                    onClick={() => run(async () => { await saveCategory({ name: s, order: categories.length + i + 1 }); })}>+ {s}</button>
                ))}
              </div>
            </div>
          )}
        </form>
        <div className="nb-card">
          {loading ? <Spinner /> : categories.length ? (
            <div className="nb-list">
              {categories.map((c, i) => (
                <div key={c.id} className="nb-row nb-row-between" style={{ borderBottom: "1px solid #efe8db", paddingBottom: 10 }}>
                  <span><span className="nb-muted">{bn(i + 1)}.</span> <b>{c.name}</b></span>
                  <div className="nb-row" style={{ gap: 6 }}>
                    <button className="button button-ghost button-sm" disabled={i === 0 || busy}
                      onClick={() => run(async () => { const prev = categories[i - 1]; await saveCategory({ ...c, order: prev.order }); await saveCategory({ ...prev, order: c.order }); })}>↑</button>
                    <button className="button button-ghost button-sm" onClick={() => { setEditing(c); setName(c.name); }}>{t("সম্পাদনা", "Edit")}</button>
                    <button className="button button-danger button-sm" disabled={busy}
                      onClick={() => window.confirm(t(`"${c.name}" ক্যাটাগরি মুছবেন? এই ক্যাটাগরির বইগুলো থেকে যাবে, শুধু ক্যাটাগরি সরে যাবে।`, `Delete the "${c.name}" category? Its books stay; only the category is removed.`)) && run(() => deleteCategory(c.id))}>{t("মুছুন", "Delete")}</button>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyState title={t("এখনো কোনো ক্যাটাগরি নেই", "No categories yet")}>{t("বাম পাশ থেকে যোগ করুন।", "Add one using the form.")}</EmptyState>}
        </div>
      </div>
    </>
  );
}
