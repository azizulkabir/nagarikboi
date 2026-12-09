"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";
import { acceptRequest, cancelRequest, declineRequest, extendHold, getMyPin, handOver, txnCode } from "@/lib/api";
import { errorMessage, formatDate, personName } from "@/lib/format";
import type { ReadRequest } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { BookCover } from "./BookCover";
import { Notice } from "./ui";

const statusText: Record<ReadRequest["status"], [string, string, string]> = {
  pending: ["সাড়ার অপেক্ষায়", "Waiting for reply", "nb-pill-gold"],
  accepted: ["গ্রহণ করা হয়েছে", "Accepted", "nb-pill-gold"],
  handed_over: ["হস্তান্তর সম্পন্ন", "Handed over", ""],
  extended: ["৩০ দিন বাড়ানো হয়েছে", "Extended 30 days", "nb-pill-clay"],
  declined: ["ফিরিয়ে দেওয়া হয়েছে", "Declined", "nb-pill-clay"],
  cancelled: ["বাতিল", "Cancelled", "nb-pill-clay"],
};

/** The requester's own handover PIN, shown once the giver has accepted. */
export function MyPin({ req }: { req: ReadRequest }) {
  const { t } = useLang();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    getMyPin(req).then(setPin).catch((e) => setError(errorMessage(e)));
  }, [req]);
  if (error) return <Notice tone="error">{error}</Notice>;
  return (
    <div className="nb-pin-box">
      <span className="nb-small">{t("আপনার হস্তান্তর পিন", "Your handover PIN")}</span>
      <b className="nb-pin">{pin || "······"}</b>
      <span className="nb-small nb-muted">{t("বই হাতে পাওয়ার পর এই পিনটি বইদাতাকে দিন। বই পাওয়ার আগে কাউকে পিন দেবেন না।", "Give this PIN to the giver after you receive the book. Don't share it before you have the book.")}</span>
    </div>
  );
}

/** One request, i.e. one transaction. `as` decides which actions are offered. */
export function RequestItem({ req, as }: { req: ReadRequest; as: "holder" | "requester" | "admin" }) {
  const { t } = useLang();
  const { profile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");

  const run = async (fn: () => Promise<void>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      setDeclining(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const [labelBn, labelEn, tone] = statusText[req.status] ?? statusText.pending;
  const pending = req.status === "pending";
  const accepted = req.status === "accepted";
  const open = pending || accepted;
  const canAct = as !== "requester";
  const canDecline = canAct && open && (accepted || req.fromShelf);

  return (
    <div className="nb-list-item">
      <div className="nb-list-thumb"><BookCover title={req.bookTitle} url={req.bookCover} width={160} /></div>
      <div>
        <h4><Link href={`/book?id=${req.bookId}`}>{req.bookTitle}</Link> <span className={`nb-pill ${tone}`}>{t(labelBn, labelEn)}</span></h4>
        <p className="nb-small nb-muted" style={{ margin: "0 0 6px" }}>{t("লেনদেন আইডি:", "Transaction ID:")} <b>{txnCode(req.id)}</b></p>
        {as === "requester" ? (
          <p>{t("বইদাতা:", "Giver:")} <b>{personName(req.holderName)}</b></p>
        ) : (
          <p>
            {t("অনুরোধকারী:", "Requested by:")} <b>{req.requesterName}</b> · 📞 <a href={`tel:${req.requesterPhone}`}>{req.requesterPhone}</a>
            <br />{req.fromShelf ? t("তাক থেকে সংগ্রহের অনুরোধ", "Collect request from the shelf") : t("৯০ দিন শেষে পড়ার অনুরোধ", "Read request after 90 days")}
            {as === "admin" && <> · {t("বইদাতা:", "Giver:")} <b>{personName(req.holderName)}</b></>}
          </p>
        )}
        <p className="nb-small" style={{ margin: "4px 0 0" }}>
          📍 {t(`${req.fromArea || "অজানা এলাকা"} থেকে ${req.requesterArea || "অজানা এলাকা"}`, `From ${req.fromArea || "unknown area"} to ${req.requesterArea || "unknown area"}`)}
        </p>
        <ul className="nb-txn-steps">
          <li>{t("অনুরোধ", "Requested")}: {formatDate(req.createdAt)}</li>
          {req.acceptedAt && <li>{t("গ্রহণ", "Accepted")}: {formatDate(req.acceptedAt)}</li>}
          {req.status === "handed_over" && <li>{t("হস্তান্তর, পিন মিলেছে", "Handed over, PIN matched")}: {formatDate(req.respondedAt)}</li>}
          {req.status === "extended" && <li>{t("সময় বাড়ানো", "Extended")}: {formatDate(req.respondedAt)}</li>}
          {req.status === "cancelled" && <li>{t("বাতিল", "Cancelled")}: {formatDate(req.respondedAt)}</li>}
          {req.status === "declined" && <li>{t("ফিরিয়ে দেওয়া", "Declined")}: {formatDate(req.respondedAt)}{req.declinedByName ? ` · ${req.declinedByName}` : ""}</li>}
        </ul>
        {req.status === "declined" && req.declineReason && (
          <div style={{ marginTop: 8 }}><Notice tone="warn"><b>{t("কারণ:", "Reason:")}</b> {req.declineReason}</Notice></div>
        )}

        {as === "requester" && pending && <p className="nb-small nb-muted">{t("বইদাতা অনুরোধটি গ্রহণ করলে এখানে আপনার পিন দেখাবে।", "Your PIN will show here once the giver accepts.")}</p>}
        {as === "requester" && accepted && <div style={{ marginTop: 10 }}><MyPin req={req} /></div>}

        {canAct && accepted && (
          <div className="nb-pin-entry">
            <span className="nb-small">{t("বই দেওয়ার সময় পাঠকের কাছ থেকে ৬ সংখ্যার পিনটি নিন এবং এখানে লিখুন।", "When you give the book, ask the reader for their 6-digit PIN and enter it here.")}</span>
            <div className="nb-row">
              <input className="nb-input" inputMode="numeric" autoComplete="off" maxLength={6} placeholder="000000" value={pin}
                aria-label={t("পাঠকের পিন", "Reader's PIN")}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} style={{ maxWidth: 160, letterSpacing: 4 }} />
              <button className="button button-primary button-sm" disabled={busy || pin.length !== 6} onClick={() => run(() => handOver(req, pin))}>
                {t("পিন মিলিয়ে হস্তান্তর করুন", "Confirm handover with PIN")}
              </button>
            </div>
          </div>
        )}

        {declining && (
          <div className="nb-decline-box">
            <label className="nb-small" htmlFor={`why-${req.id}`}>{t("ফিরিয়ে দেওয়ার কারণ লিখুন। অনুরোধকারী ও অ্যাডমিনরা এটি দেখতে পাবেন।", "Write the reason. The requester and admins will see it.")}</label>
            <textarea id={`why-${req.id}`} className="nb-input" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="nb-row">
              <button className="button button-danger button-sm" disabled={busy || reason.trim().length < 3}
                onClick={() => profile && run(() => declineRequest(req, reason, profile))}>{t("ফিরিয়ে দিন", "Decline")}</button>
              <button className="button button-ghost button-sm" disabled={busy} onClick={() => setDeclining(false)}>{t("থাক", "Never mind")}</button>
            </div>
          </div>
        )}
        {error && <div style={{ marginTop: 8 }}><Notice tone="error">{error}</Notice></div>}
      </div>
      <div className="nb-list-actions">
        {open && as === "requester" && (
          <button className="button button-danger button-sm" disabled={busy} onClick={() => run(() => cancelRequest(req), t("অনুরোধটি বাতিল করবেন?", "Cancel this request?"))}>{t("বাতিল করুন", "Cancel")}</button>
        )}
        {pending && canAct && (
          <button className="button button-primary button-sm" disabled={busy}
            onClick={() => run(() => acceptRequest(req), t(`${req.requesterName}-এর অনুরোধ গ্রহণ করবেন? গ্রহণ করলে তিনি একটি পিন পাবেন।`, `Accept ${req.requesterName}'s request? They will get a PIN.`))}>
            {t("গ্রহণ করুন", "Accept")}
          </button>
        )}
        {canDecline && !declining && (
          <button className="button button-ghost button-sm" disabled={busy} onClick={() => setDeclining(true)}>{t("ফিরিয়ে দিন", "Decline")}</button>
        )}
        {pending && canAct && !req.fromShelf && (
          <button className="button button-ghost button-sm" disabled={busy}
            onClick={() => run(() => extendHold(req), t("আরও ৩০ দিন বইটি রাখতে চান? এটি শুধু একবার করা যাবে।", "Keep the book 30 more days? You can only do this once."))}>
            {t("আরও ৩০ দিন রাখুন", "Keep 30 more days")}
          </button>
        )}
      </div>
    </div>
  );
}
