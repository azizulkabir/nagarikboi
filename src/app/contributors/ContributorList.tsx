"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, NotConfigured, Spinner } from "@/components/ui";
import { listContributors, publicBooks } from "@/lib/api";
import { bn } from "@/lib/format";
import type { Book, Contributor } from "@/lib/types";

export function ContributorList() {
  const { configured } = useAuth();
  const [people, setPeople] = useState<Contributor[] | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  useEffect(() => {
    if (!configured) return;
    listContributors().then(setPeople).catch(() => setPeople([]));
    publicBooks().then(setBooks).catch(() => {});
  }, [configured]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of books) if (b.ownerType === "contributor") m.set(b.ownerId, (m.get(b.ownerId) ?? 0) + 1);
    return m;
  }, [books]);

  if (!configured) return <NotConfigured />;
  if (people === null) return <Spinner />;
  if (!people.length) {
    return (
      <EmptyState title="প্রথম কন্ট্রিবিউটর হোন">
        <p>আপনার বই দিয়ে কমিউনিটির শুরুটা আপনিই করুন।</p>
        <Link className="button button-primary" href="/contribute">কন্ট্রিবিউটর হোন</Link>
      </EmptyState>
    );
  }
  return (
    <div className="nb-cat-grid nb-fade-in">
      {people
        .sort((a, b) => (counts.get(b.uid) ?? 0) - (counts.get(a.uid) ?? 0))
        .map((p) => (
          <div key={p.username} className="nb-cat-card">
            <div>
              <b>{p.name}</b><br />
              <span>@{p.username}{p.area ? ` · ${p.area}` : ""}</span><br />
              <span>{bn(counts.get(p.uid) ?? 0)}টি বই দিয়েছেন</span>
            </div>
            <i>✳</i>
          </div>
        ))}
    </div>
  );
}
