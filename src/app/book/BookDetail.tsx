"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { statusBadge } from "@/components/BookCard";
import { BookCover } from "@/components/BookCover";
import { EmptyState, Notice, NotConfigured, Spinner } from "@/components/ui";
import { bookHistory, cancelRequest, profileComplete, requestBook, txnCode, watchBook, watchRequest, type HistoryEntry } from "@/lib/api";
import { MyPin } from "@/components/RequestItem";
import { EXTEND_DAYS, HOLD_DAYS } from "@/lib/config";
import { bn, daysUntil, errorMessage, formatDate, langName, personName } from "@/lib/format";
import { useLang } from "@/lib/i18n";
import type { Book, ReadRequest } from "@/lib/types";

const historyLabel: Record<HistoryEntry["type"], [string, string]> = {
  collected: ["বইটি সংগ্রহ করেছেন", "collected the book"],
  requested: ["পড়ার অনুরোধ পাঠিয়েছেন", "requested to read it"],
  handed_over: ["বইটি হাতে পেয়েছেন", "received the book"],
  extended: ["আরও ৩০ দিন সময় নিয়েছেন", "took 30 more days"],
};

export function BookDetail() {
  const id = useSearchParams().get("id") ?? "";
  const { configured } = useAuth();
  const { t } = useLang();
  const [book, setBook] = useState<Book | null | undefined>(undefined);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    if (!configured || !id) return;
    const stop = watchBook(id, setBook);
    return stop;
  }, [configured, id]);

  useEffect(() => {
    if (!configured || !id) return;
    bookHistory(id).then(setHistory).catch(() => {});
  }, [configured, id, book?.holderId, book?.pendingRequestId]);

  if (!configured) return <NotConfigured />;
  if (!id) return <EmptyState title={t("কোনো বই নির্বাচন করা হয়নি", "No book selected")}><Link className="text-link" href="/books">{t("সব বই দেখুন", "See all books")}</Link></EmptyState>;
  if (book === undefined) return <Spinner />;
  if (book === null) return <EmptyState title={t("বইটি খুঁজে পাওয়া যায়নি", "Book not found")}><Link className="text-link" href="/books">{t("সব বই দেখুন", "See all books")}</Link></EmptyState>;

  const badge = statusBadge(book);
  const facts = [
    [t("ক্যাটাগরি", "Category"), book.categoryName || "—"],
    [t("প্রকাশের সাল", "Year published"), book.publishedYear ? bn(book.publishedYear) : "—"],
    [t("প্রকাশনী", "Publisher"), book.publisher || "—"],
    [t("ভাষা", "Language"), langName(book.language) || "—"],
    [t("পৃষ্ঠা", "Pages"), book.pages ? bn(book.pages) : "—"],
    ["ISBN", book.isbn || "—"],
  ];

  return (
    <div className="nb-detail nb-fade-in">
      <div>
        <div className="nb-detail-cover"><BookCover title={book.title} author={book.author} url={book.coverUrl} width={720} /></div>
      </div>
      <div className="nb-stack">
        <div>
          <Link className="text-link" href="/books">{t("সব বই", "All books")}</Link>
          <div className="nb-row" style={{ marginTop: 18 }}>
            <span className={`nb-badge nb-badge-static nb-badge-${badge.tone}`}>{badge.label}</span>
            {book.categoryName && <Link className="nb-pill" href={`/books?category=${book.categoryId}`}>{book.categoryName}</Link>}
          </div>
          <h1>{book.title}</h1>
          <p className="nb-detail-author">
            <Link href={`/books?author=${encodeURIComponent(book.author)}`}>{book.author}</Link>
          </p>
          <div className="nb-facts">
            {facts.map(([k, v]) => <div className="nb-fact" key={k}><span>{k}</span><b>{v}</b></div>)}
          </div>
          {book.description && <p className="nb-desc">{book.description}</p>}
        </div>

        <ActionBox book={book} />

        <div className="nb-grid-2">
          <div className="nb-action-box">
            <h3>{t("বইটি কার?", "Whose book is it?")}</h3>
            <div className="nb-where">
              <div>
                {book.ownerType === "contributor" ? (
                  <>
                    <b>{book.ownerName}</b>
                    {book.ownerUsername && <div className="nb-small nb-muted">{t("কন্ট্রিবিউটর", "Contributor")} @{book.ownerUsername}</div>}
                  </>
                ) : (
                  <><b>{t("নাগরিক বই লাইব্রেরি", "Nagarik Boi Library")}</b><div className="nb-small nb-muted">{t("লাইব্রেরির নিজস্ব বই", "Owned by the library")}</div></>
                )}
              </div>
            </div>
            <div className="nb-small nb-muted">{t(`এ পর্যন্ত ${bn(book.timesCollected ?? 0)} জন পাঠক বইটি সংগ্রহ করেছেন।`, `${book.timesCollected ?? 0} readers have collected this book so far.`)}</div>
          </div>
          <div className="nb-action-box">
            <h3>{t("বইটির যাত্রাপথ", "The book's journey")}</h3>
            {history.length ? (
              <ul className="nb-timeline">
                {history.filter((h) => h.type !== "requested").slice(0, 6).map((h) => (
                  <li key={h.id}><b>{personName(h.userName)}</b> {t(...historyLabel[h.type])}{h.area ? ` · ${h.area}` : ""}<small>{formatDate(h.at)}</small></li>
                ))}
              </ul>
            ) : (
              <p className="nb-small nb-muted" style={{ margin: 0 }}>{t("বইটি এখনো কোনো পাঠকের হাতে যায়নি। আপনিই হতে পারেন প্রথম পাঠক!", "This book hasn't reached a reader yet. You could be the first!")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionBox({ book }: { book: Book }) {
  const { ready, user, profile } = useAuth();
  const { t } = useLang();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ tone: "ok", text: ok });
    } catch (e) {
      setMsg({ tone: "error", text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  const left = daysUntil(book.holdUntil);
  const held = book.status === "with_reader";
  const total = book.extensions ? HOLD_DAYS + EXTEND_DAYS : HOLD_DAYS;
  const pct = held && left !== null ? Math.min(100, Math.max(0, ((total - Math.max(left, 0)) / total) * 100)) : 0;
  const mine = user && book.holderId === user.uid;
  const myRequest = user && book.pendingRequesterId === user.uid;
  const canRequestNow = !book.pendingRequestId && (!held || (left !== null && left <= 0));

  let body: React.ReactNode;
  if (!ready) body = <Spinner />;
  else if (mine) {
    body = (
      <>
        <Notice tone="ok">{held ? t(`বইটি এখন আপনার কাছে আছে — ${formatDate(book.holdUntil)} পর্যন্ত রাখতে পারবেন।`, `You have this book now — you can keep it until ${formatDate(book.holdUntil)}.`) : t("বইটি এখন আপনার কাছে আছে।", "You have this book now.")}</Notice>
        {book.pendingRequestId && <Notice tone="warn"><b>{book.pendingRequesterName}</b> {t("বইটি পড়ার অনুরোধ করেছেন।", "has asked to read this book.")} <Link className="text-link" href="/account?tab=incoming">{t("অনুরোধ দেখুন", "View request")}</Link></Notice>}
      </>
    );
  } else if (myRequest) {
    body = (
      <>
        <MyRequestStatus requestId={book.pendingRequestId} giver={personName(book.holderName)} />
        <button className="button button-danger button-sm" disabled={busy}
          onClick={() => run(() => cancelRequest({ id: book.pendingRequestId, bookId: book.id } as ReadRequest), t("অনুরোধটি বাতিল করা হয়েছে।", "Request cancelled."))}>
          {t("অনুরোধ বাতিল করুন", "Cancel request")}
        </button>
      </>
    );
  } else if (book.pendingRequestId) {
    body = <Notice tone="warn">{t("এই বইয়ের জন্য অন্য একজন পাঠকের অনুরোধ অপেক্ষায় আছে। কিছুদিন পর আবার দেখুন।", "Another reader's request for this book is waiting. Please check back in a few days.")}</Notice>;
  } else if (!canRequestNow) {
    body = (
      <>
        <p className="nb-small" style={{ margin: 0 }}>
          {t("বইটি এখন একজন পাঠকের কাছে আছে।", "A reader has this book now.")} {t("আপনি", "You can send a request in")} <b>{left !== null ? bn(Math.max(left, 0)) : "—"} {t("দিন", "days")}</b> {t(`পর (${formatDate(book.holdUntil)}) পড়ার অনুরোধ পাঠাতে পারবেন।`, `(${formatDate(book.holdUntil)}).`)}
        </p>
        <button className="button button-ghost" disabled>{t("অনুরোধ এখনো খোলেনি", "Requests not open yet")}</button>
      </>
    );
  } else if (!user) {
    body = (
      <>
        <p className="nb-small nb-muted" style={{ margin: 0 }}>{t("বই সংগ্রহ করতে আগে বিনামূল্যে একটি অ্যাকাউন্ট খুলুন।", "Open a free account to collect books.")}</p>
        <div className="nb-row">
          <Link className="button button-primary" href={`/login?next=${encodeURIComponent(`/book?id=${book.id}`)}`}>{t("লগইন করে সংগ্রহ করুন", "Log in to collect")}</Link>
          <Link className="button button-ghost" href="/register">{t("অ্যাকাউন্ট খুলুন", "Sign up")}</Link>
        </div>
      </>
    );
  } else if (!profileComplete(profile)) {
    body = (
      <>
        <Notice tone="warn">{t("সংগ্রহ করার আগে প্রোফাইলে আপনার মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন — যাতে বইটি আপনার কাছে পৌঁছানো যায়।", "Before collecting, add your mobile number, district and area to your profile — so the book can reach you.")}</Notice>
        <Link className="button button-primary" href="/account?tab=profile">{t("প্রোফাইল সম্পূর্ণ করুন", "Complete your profile")}</Link>
      </>
    );
  } else {
    body = (
      <>
        <p className="nb-small" style={{ margin: 0, lineHeight: 1.9 }}>
          {held
            ? <>{t("বর্তমান পাঠকের সময় শেষ হয়েছে। অনুরোধ পাঠালে", "The current reader's time is up. If you send a request,")} <b>{personName(book.holderName)}</b> {t("বইটি আপনাকে দেবেন অথবা একবার ৩০ দিন সময় বাড়াতে পারবেন।", "will give you the book or can extend once by 30 days.")}</>
            : <>{t("বিনামূল্যে সংগ্রহ করুন। বইটি হাতে পাওয়ার দিন থেকে", "Collect it for free. You can keep the book for")} <b>{t("৯০ দিন", "90 days")}</b> {t("আপনার কাছে রাখতে পারবেন।", "from the day you receive it.")}</>}
        </p>
        <button className="button button-clay" disabled={busy}
          onClick={() => profile && run(() => requestBook(book, profile), held ? t("অনুরোধ পাঠানো হয়েছে।", "Request sent.") : t("সংগ্রহের অনুরোধ পাঠানো হয়েছে! বইটি হস্তান্তরের জন্য শীঘ্রই আপনার সঙ্গে যোগাযোগ করা হবে।", "Collect request sent! You'll be contacted soon to arrange the handover."))}>
          {busy ? t("পাঠানো হচ্ছে…", "Sending…") : held ? t("পড়ার অনুরোধ পাঠান", "Send a read request") : t("সংগ্রহ করুন", "Collect")}
        </button>
      </>
    );
  }

  return (
    <div className="nb-action-box">
      <div className="nb-row nb-row-between">
        <h3>{held ? t("বইটি এখন কোথায়", "Where the book is now") : t("বইটি তাকে আছে", "On the shelf")}</h3>
        <span className="nb-small nb-muted">📍 {book.holderArea || "—"}</span>
      </div>
      <div className="nb-where">
        <span className="nb-where-icon">{held ? "📖" : "📚"}</span>
        <div>
          <b>{personName(book.holderName)}</b>
          <div className="nb-small nb-muted">
            {held ? <>{t(`${formatDate(book.holdSince)} থেকে পড়ছেন`, `Reading since ${formatDate(book.holdSince)}`)}{book.extensions ? t(" · ৩০ দিন বাড়ানো হয়েছে", " · extended by 30 days") : ""}</> : t("সংগ্রহের জন্য অপেক্ষায়", "Waiting to be collected")}
          </div>
        </div>
      </div>
      {held && (
        <div>
          <div className="nb-progress"><span style={{ width: `${pct}%` }} /></div>
          <div className="nb-row nb-row-between nb-small nb-muted" style={{ marginTop: 6 }}>
            <span>{t("সময় শেষ:", "Due:")} {formatDate(book.holdUntil)}</span>
            <span>{left !== null && left > 0 ? t(`${bn(left)} দিন বাকি`, `${left} days left`) : t("সময় শেষ", "Time is up")}</span>
          </div>
        </div>
      )}
      {body}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  );
}

/** The signed-in reader's open request for this book: waiting, or accepted with their PIN. */
function MyRequestStatus({ requestId, giver }: { requestId: string; giver: string }) {
  const { t } = useLang();
  const [req, setReq] = useState<ReadRequest | null | undefined>(undefined);
  useEffect(() => watchRequest(requestId, setReq), [requestId]);
  if (req === undefined) return <Spinner />;
  if (req?.status === "accepted") {
    return (
      <>
        <Notice tone="ok"><b>{giver}</b> {t("আপনার অনুরোধ গ্রহণ করেছেন। বই হাতে পেলে নিচের পিনটি তাঁকে দিন, তখন থেকেই আপনার ৯০ দিন শুরু হবে।", "accepted your request. When you receive the book, give them the PIN below. Your 90 days start then.")}</Notice>
        <MyPin req={req} />
        <span className="nb-small nb-muted">{t("লেনদেন আইডি:", "Transaction ID:")} {txnCode(req.id)}</span>
      </>
    );
  }
  return (
    <Notice tone="info">{t("আপনার অনুরোধ পাঠানো হয়েছে।", "Your request has been sent.")} <b>{giver}</b> {t("অনুরোধটি গ্রহণ করলে এখানে আপনার হস্তান্তর পিন দেখাবে।", "Your handover PIN will show here once they accept.")}</Notice>
  );
}
