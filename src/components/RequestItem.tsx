"use client";

import Link from "next/link";
import { useState } from "react";
import { cancelRequest, declineRequest, extendHold, handOver } from "@/lib/api";
import { errorMessage, formatDate } from "@/lib/format";
import type { ReadRequest } from "@/lib/types";
import { BookCover } from "./BookCover";
import { Notice } from "./ui";

const statusText: Record<ReadRequest["status"], [string, string]> = {
  pending: ["অপেক্ষায়", "nb-pill-gold"],
  handed_over: ["হস্তান্তর হয়েছে", ""],
  extended: ["৩০ দিন বাড়ানো হয়েছে", "nb-pill-clay"],
  declined: ["ফিরিয়ে দেওয়া হয়েছে", "nb-pill-clay"],
  cancelled: ["বাতিল", "nb-pill-clay"],
};

/** One request row. `as` decides which actions are offered. */
export function RequestItem({ req, as }: { req: ReadRequest; as: "holder" | "requester" | "admin" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (fn: () => Promise<void>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const [label, tone] = statusText[req.status];
  const pending = req.status === "pending";

  return (
    <div className="nb-list-item">
      <div className="nb-list-thumb"><BookCover title={req.bookTitle} url={req.bookCover} width={160} /></div>
      <div>
        <h4><Link href={`/book?id=${req.bookId}`}>{req.bookTitle}</Link> <span className={`nb-pill ${tone}`}>{label}</span></h4>
        {as === "requester" ? (
          <p>বর্তমানে আছে: <b>{req.holderName}</b> · অনুরোধ: {formatDate(req.createdAt)}</p>
        ) : (
          <p>
            অনুরোধকারী: <b>{req.requesterName}</b> · 📞 <a href={`tel:${req.requesterPhone}`}>{req.requesterPhone}</a> · 📍 {req.requesterArea}
            <br />{req.fromShelf ? "তাক থেকে সংগ্রহের অনুরোধ" : "৯০ দিন শেষে পড়ার অনুরোধ"} · {formatDate(req.createdAt)}
            {as === "admin" && <> · রক্ষক: {req.holderName}</>}
          </p>
        )}
        {error && <div style={{ marginTop: 8 }}><Notice tone="error">{error}</Notice></div>}
      </div>
      <div className="nb-list-actions">
        {pending && as === "requester" && (
          <button className="button button-danger button-sm" disabled={busy} onClick={() => run(() => cancelRequest(req), "অনুরোধটি বাতিল করবেন?")}>বাতিল করুন</button>
        )}
        {pending && as !== "requester" && (
          <>
            <button className="button button-primary button-sm" disabled={busy}
              onClick={() => run(() => handOver(req), `বইটি ${req.requesterName}-এর হাতে দিয়েছেন? নিশ্চিত করলে তাঁর ৯০ দিন শুরু হবে।`)}>
              হস্তান্তর করেছি
            </button>
            {req.fromShelf ? (
              <button className="button button-ghost button-sm" disabled={busy} onClick={() => run(() => declineRequest(req), "অনুরোধটি ফিরিয়ে দেবেন?")}>ফিরিয়ে দিন</button>
            ) : (
              <button className="button button-ghost button-sm" disabled={busy}
                onClick={() => run(() => extendHold(req), "আরও ৩০ দিন বইটি রাখতে চান? এটি শুধু একবার করা যাবে।")}>
                আরও ৩০ দিন রাখুন
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
