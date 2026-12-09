"use client";

import { useLang } from "@/lib/i18n";
import { useEffect, useMemo, useState } from "react";
import { RequestItem } from "@/components/RequestItem";
import { EmptyState, Notice, Spinner } from "@/components/ui";
import { listAllRequests, txnCode } from "@/lib/api";
import { bn, errorMessage } from "@/lib/format";
import type { ReadRequest } from "@/lib/types";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<ReadRequest[] | null>(null);
  const [filter, setFilter] = useState("open");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const { t } = useLang();

  const load = () => listAllRequests().then(setRequests).catch((e) => setError(errorMessage(e)));
  useEffect(() => {
    load();
    const timer = setInterval(load, 20_000);
    return () => clearInterval(timer);
  }, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (requests ?? []).filter((r) => {
      const byStatus = !filter || (filter === "open" ? r.status === "pending" || r.status === "accepted" : r.status === filter);
      if (!byStatus) return false;
      if (!needle) return true;
      return [txnCode(r.id), r.id, r.bookTitle, r.requesterName, r.holderName, r.fromArea, r.requesterArea, r.declineReason]
        .some((v) => (v ?? "").toLowerCase().includes(needle));
    });
  }, [requests, filter, q]);
  const pending = (requests ?? []).filter((r) => r.status === "pending" || r.status === "accepted").length;

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>{t("অনুরোধ ও লেনদেন", "Requests & transactions")}</h1><span className="nb-muted">{t(`${bn(pending)}টি লেনদেন চলমান`, `${pending} transactions open`)}</span></div>
        <div className="nb-row">
        <input className="nb-input" style={{ width: 240 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("আইডি, বই বা নাম দিয়ে খুঁজুন", "Search by ID, book or name")} aria-label={t("লেনদেন খুঁজুন", "Search transactions")} />
        <select className="nb-select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="open">{t("চলমান", "Open")}</option>
          <option value="pending">{t("সাড়ার অপেক্ষায়", "Waiting for reply")}</option>
          <option value="accepted">{t("গ্রহণ করা, পিনের অপেক্ষায়", "Accepted, waiting for PIN")}</option><option value="handed_over">{t("হস্তান্তর হয়েছে", "Handed over")}</option><option value="extended">{t("সময় বাড়ানো", "Extended")}</option><option value="declined">{t("ফিরিয়ে দেওয়া", "Declined")}</option><option value="cancelled">{t("বাতিল", "Cancelled")}</option><option value="">{t("সব লেনদেনের ইতিহাস", "Full history")}</option>
        </select>
        </div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <Notice tone="info">{t("প্রতিটি অনুরোধ একটি লেনদেন, যার নিজস্ব আইডি আছে। এখানে দেখা যায় বইটি কার কাছ থেকে কার কাছে, কোন এলাকা থেকে কোন এলাকায় গেছে, আর ফিরিয়ে দেওয়া হলে তার কারণ। লাইব্রেরির বইয়ের অনুরোধ যেকোনো অ্যাডমিন গ্রহণ করতে পারেন। বই দেওয়ার সময় পাঠকের পিন লিখলে হস্তান্তর সম্পন্ন হয় এবং পাঠকের ৯০ দিন শুরু হয়।", "Each request is a transaction with its own ID. Here you can see who the book went from and to, which areas it moved between, and the reason if it was declined. Any admin can accept requests for library books. Entering the reader's PIN when giving the book completes the handover and starts the reader's 90 days.")}</Notice>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {requests === null ? <Spinner /> : list.length ? (
        <div className="nb-list">{list.map((r) => <RequestItem key={r.id} req={r} as="admin" />)}</div>
      ) : <EmptyState title={t("এই তালিকায় কোনো অনুরোধ নেই", "No requests in this list")} />}
    </>
  );
}
