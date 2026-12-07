"use client";

import { useLang } from "@/lib/i18n";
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
  const { t } = useLang();

  const load = () => listAllRequests().then(setRequests).catch((e) => setError(errorMessage(e)));
  useEffect(() => {
    load();
    const timer = setInterval(load, 20_000);
    return () => clearInterval(timer);
  }, []);

  const list = useMemo(() => (requests ?? []).filter((r) => !filter || r.status === filter), [requests, filter]);
  const pending = (requests ?? []).filter((r) => r.status === "pending").length;

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>{t("অনুরোধ ও হস্তান্তর", "Requests & handovers")}</h1><span className="nb-muted">{t(`${bn(pending)}টি অনুরোধ অপেক্ষায়`, `${pending} requests pending`)}</span></div>
        <select className="nb-select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="pending">{t("অপেক্ষমাণ", "Pending")}</option><option value="handed_over">{t("হস্তান্তর হয়েছে", "Handed over")}</option><option value="extended">{t("সময় বাড়ানো", "Extended")}</option><option value="declined">{t("ফিরিয়ে দেওয়া", "Declined")}</option><option value="cancelled">{t("বাতিল", "Cancelled")}</option><option value="">{t("সব", "All")}</option>
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <Notice tone="info">{t("লাইব্রেরির বইয়ের অনুরোধগুলো যেকোনো অ্যাডমিন সামলাতে পারেন। বই পাঠকের হাতে দেওয়ার পর ‘হস্তান্তর করেছি’ চাপুন — তখন থেকেই পাঠকের ৯০ দিন শুরু হবে।", "Any admin can handle requests for library books. After giving the book to the reader, tap ‘I handed it over’ — the reader's 90 days start then.")}</Notice>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {requests === null ? <Spinner /> : list.length ? (
        <div className="nb-list">{list.map((r) => <RequestItem key={r.id} req={r} as="admin" />)}</div>
      ) : <EmptyState title={t("এই তালিকায় কোনো অনুরোধ নেই", "No requests in this list")} />}
    </>
  );
}
