"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, NotConfigured, Spinner, useCategories } from "@/components/ui";
import { publicBooks } from "@/lib/api";
import { bn } from "@/lib/format";
import type { Book } from "@/lib/types";

export function CategoryList() {
  const { configured } = useAuth();
  const { categories, loading } = useCategories();
  const { t } = useLang();
  const [books, setBooks] = useState<Book[]>([]);
  useEffect(() => {
    if (configured) publicBooks().then(setBooks).catch(() => {});
  }, [configured]);
  const counts = useMemo(() => {
    const m = new Map<string, { total: number; free: number }>();
    for (const b of books) {
      const c = m.get(b.categoryId) ?? { total: 0, free: 0 };
      c.total += 1;
      if (b.status === "available" && !b.pendingRequestId) c.free += 1;
      m.set(b.categoryId, c);
    }
    return m;
  }, [books]);

  if (!configured) return <NotConfigured />;
  if (loading) return <Spinner />;
  if (!categories.length) return <EmptyState title={t("এখনো কোনো ক্যাটাগরি যোগ হয়নি", "No categories yet")} />;
  return (
    <div className="nb-cat-grid nb-fade-in">
      {categories.map((c) => {
        const n = counts.get(c.id) ?? { total: 0, free: 0 };
        return (
          <Link key={c.id} className="nb-cat-card" href={`/books?category=${c.id}`}>
            <div>
              <b>{c.name}</b><br />
              <span>{t(`${bn(n.total)}টি বই · ${bn(n.free)}টি এখনই সংগ্রহযোগ্য`, `${n.total} books · ${n.free} available now`)}</span>
            </div>
            <i>→</i>
          </Link>
        );
      })}
    </div>
  );
}
