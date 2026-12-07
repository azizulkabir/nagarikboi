"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useState } from "react";
import { cancelRequest, declineRequest, extendHold, handOver } from "@/lib/api";
import { errorMessage, formatDate, personName } from "@/lib/format";
import type { ReadRequest } from "@/lib/types";
import { BookCover } from "./BookCover";
import { Notice } from "./ui";

const statusText: Record<ReadRequest["status"], [string, string, string]> = {
  pending: ["অপেক্ষায়", "Pending", "nb-pill-gold"],
  handed_over: ["হস্তান্তর হয়েছে", "Handed over", ""],
  extended: ["৩০ দিন বাড়ানো হয়েছে", "Extended 30 days", "nb-pill-clay"],
  declined: ["ফিরিয়ে দেওয়া হয়েছে", "Declined", "nb-pill-clay"],
  cancelled: ["বাতিল", "Cancelled", "nb-pill-clay"],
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
  const { t } = useLang();
  const [labelBn, labelEn, tone] = statusText[req.status];
  const label = t(labelBn, labelEn);
  const pending = req.status === "pending";

  return (
    <div className="nb-list-item">
      <div className="nb-list-thumb"><BookCover title={req.bookTitle} url={req.bookCover} width={160} /></div>
      <div>
        <h4><Link href={`/book?id=${req.bookId}`}>{req.bookTitle}</Link> <span className={`nb-pill ${tone}`}>{label}</span></h4>
        {as === "requester" ? (
          <p>{t("বর্তমানে আছে:", "Now with:")} <b>{personName(req.holderName)}</b> · {t("অনুরোধ:", "Requested:")} {formatDate(req.createdAt)}</p>
        ) : (
          <p>
            {t("অনুরোধকারী:", "Requested by:")} <b>{req.requesterName}</b> · 📞 <a href={`tel:${req.requesterPhone}`}>{req.requesterPhone}</a> · 📍 {req.requesterArea}
            <br />{req.fromShelf ? t("তাক থেকে সংগ্রহের অনুরোধ", "Collect request from the shelf") : t("৯০ দিন শেষে পড়ার অনুরোধ", "Read request after 90 days")} · {formatDate(req.createdAt)}
            {as === "admin" && <> · {t("রক্ষক:", "Keeper:")} {personName(req.holderName)}</>}
          </p>
        )}
        {error && <div style={{ marginTop: 8 }}><Notice tone="error">{error}</Notice></div>}
      </div>
      <div className="nb-list-actions">
        {pending && as === "requester" && (
          <button className="button button-danger button-sm" disabled={busy} onClick={() => run(() => cancelRequest(req), t("অনুরোধটি বাতিল করবেন?", "Cancel this request?"))}>{t("বাতিল করুন", "Cancel")}</button>
        )}
        {pending && as !== "requester" && (
          <>
            <button className="button button-primary button-sm" disabled={busy}
              onClick={() => run(() => handOver(req), t(`বইটি ${req.requesterName}-এর হাতে দিয়েছেন? নিশ্চিত করলে তাঁর ৯০ দিন শুরু হবে।`, `Have you given the book to ${req.requesterName}? Confirming starts their 90 days.`))}>
              {t("হস্তান্তর করেছি", "I handed it over")}
            </button>
            {req.fromShelf ? (
              <button className="button button-ghost button-sm" disabled={busy} onClick={() => run(() => declineRequest(req), t("অনুরোধটি ফিরিয়ে দেবেন?", "Decline this request?"))}>{t("ফিরিয়ে দিন", "Decline")}</button>
            ) : (
              <button className="button button-ghost button-sm" disabled={busy}
                onClick={() => run(() => extendHold(req), t("আরও ৩০ দিন বইটি রাখতে চান? এটি শুধু একবার করা যাবে।", "Keep the book 30 more days? You can only do this once."))}>
                {t("আরও ৩০ দিন রাখুন", "Keep 30 more days")}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
