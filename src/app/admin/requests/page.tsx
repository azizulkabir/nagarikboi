"use client";

import { useEffect, useMemo, useState } from "react";
import { RequestItem } from "@/components/RequestItem";
import { EmptyState, Notice, Spinner } from "@/components/ui";
import { listAllRequests } from "@/lib/api";
import { bn, errorMessage } from "@/lib/format";
import type { ReadRequest } from "@/lib/types";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<ReadRequest[] | null>(null);
  const [filter, setFilter] = useState("pending");
  const [error, setError] = useState("");

  const load = () => listAllRequests().then(setRequests).catch((e) => setError(errorMessage(e)));
  useEffect(() => {
    load();
    const t = setInterval(load, 20_000);
    return () => clearInterval(t);
  }, []);

  const list = useMemo(() => (requests ?? []).filter((r) => !filter || r.status === filter), [requests, filter]);
  const pending = (requests ?? []).filter((r) => r.status === "pending").length;

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>অনুরোধ ও হস্তান্তর</h1><span className="nb-muted">{bn(pending)}টি অনুরোধ অপেক্ষায়</span></div>
        <select className="nb-select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="pending">অপেক্ষমাণ</option><option value="handed_over">হস্তান্তর হয়েছে</option><option value="extended">সময় বাড়ানো</option><option value="declined">ফিরিয়ে দেওয়া</option><option value="cancelled">বাতিল</option><option value="">সব</option>
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <Notice tone="info">লাইব্রেরির বইয়ের অনুরোধগুলো যেকোনো অ্যাডমিন সামলাতে পারেন। বই পাঠকের হাতে দেওয়ার পর ‘হস্তান্তর করেছি’ চাপুন — তখন থেকেই পাঠকের ৯০ দিন শুরু হবে।</Notice>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {requests === null ? <Spinner /> : list.length ? (
        <div className="nb-list">{list.map((r) => <RequestItem key={r.id} req={r} as="admin" />)}</div>
      ) : <EmptyState title="এই তালিকায় কোনো অনুরোধ নেই" />}
    </>
  );
}
