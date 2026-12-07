"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { statusBadge } from "@/components/BookCard";
import { BookCover } from "@/components/BookCover";
import { EmptyState, Notice, NotConfigured, Spinner } from "@/components/ui";
import { bookHistory, cancelRequest, profileComplete, requestBook, watchBook, type HistoryEntry } from "@/lib/api";
import { EXTEND_DAYS, HOLD_DAYS } from "@/lib/config";
import { bn, daysUntil, errorMessage, formatDate } from "@/lib/format";
import type { Book, ReadRequest } from "@/lib/types";

const historyLabel: Record<HistoryEntry["type"], string> = {
  collected: "বইটি সংগ্রহ করেছেন",
  requested: "পড়ার অনুরোধ পাঠিয়েছেন",
  handed_over: "বইটি হাতে পেয়েছেন",
  extended: "আরও ৩০ দিন সময় নিয়েছেন",
};

export function BookDetail() {
  const id = useSearchParams().get("id") ?? "";
  const { configured } = useAuth();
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
  if (!id) return <EmptyState title="কোনো বই নির্বাচন করা হয়নি"><Link className="text-link" href="/books">সব বই দেখুন</Link></EmptyState>;
  if (book === undefined) return <Spinner />;
  if (book === null) return <EmptyState title="বইটি খুঁজে পাওয়া যায়নি"><Link className="text-link" href="/books">সব বই দেখুন</Link></EmptyState>;

  const badge = statusBadge(book);
  const facts = [
    ["ক্যাটাগরি", book.categoryName || "—"],
    ["প্রকাশের সাল", book.publishedYear ? bn(book.publishedYear) : "—"],
    ["প্রকাশনী", book.publisher || "—"],
    ["ভাষা", book.language || "—"],
    ["পৃষ্ঠা", book.pages ? bn(book.pages) : "—"],
    ["ISBN", book.isbn || "—"],
  ];

  return (
    <div className="nb-detail nb-fade-in">
      <div>
        <div className="nb-detail-cover"><BookCover title={book.title} author={book.author} url={book.coverUrl} width={720} /></div>
      </div>
      <div className="nb-stack">
        <div>
          <Link className="text-link" href="/books">← সব বই</Link>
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
            <h3>বইটি কার?</h3>
            <div className="nb-where">
              <span className="nb-where-icon">✳</span>
              <div>
                {book.ownerType === "contributor" ? (
                  <>
                    <b>{book.ownerName}</b>
                    {book.ownerUsername && <div className="nb-small nb-muted">কন্ট্রিবিউটর @{book.ownerUsername}</div>}
                  </>
                ) : (
                  <><b>নাগরিক বই লাইব্রেরি</b><div className="nb-small nb-muted">লাইব্রেরির নিজস্ব বই</div></>
                )}
              </div>
            </div>
            <div className="nb-small nb-muted">এ পর্যন্ত {bn(book.timesCollected ?? 0)} জন পাঠক বইটি সংগ্রহ করেছেন।</div>
          </div>
          <div className="nb-action-box">
            <h3>বইটির যাত্রাপথ</h3>
            {history.length ? (
              <ul className="nb-timeline">
                {history.filter((h) => h.type !== "requested").slice(0, 6).map((h) => (
                  <li key={h.id}><b>{h.userName}</b> {historyLabel[h.type]}{h.area ? ` · ${h.area}` : ""}<small>{formatDate(h.at)}</small></li>
                ))}
              </ul>
            ) : (
              <p className="nb-small nb-muted" style={{ margin: 0 }}>বইটি এখনো কোনো পাঠকের হাতে যায়নি। আপনিই হতে পারেন প্রথম পাঠক!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionBox({ book }: { book: Book }) {
  const { ready, user, profile } = useAuth();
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
        <Notice tone="ok">বইটি এখন আপনার কাছে আছে{held ? ` — ${formatDate(book.holdUntil)} পর্যন্ত রাখতে পারবেন।` : "।"}</Notice>
        {book.pendingRequestId && <Notice tone="warn"><b>{book.pendingRequesterName}</b> বইটি পড়ার অনুরোধ করেছেন। <Link className="text-link" href="/account?tab=incoming">অনুরোধ দেখুন →</Link></Notice>}
      </>
    );
  } else if (myRequest) {
    body = (
      <>
        <Notice tone="info">আপনার অনুরোধ পাঠানো হয়েছে। <b>{book.holderName}</b> বইটি হস্তান্তর করলেই ৯০ দিনের সময় শুরু হবে।</Notice>
        <button className="button button-danger button-sm" disabled={busy}
          onClick={() => run(() => cancelRequest({ id: book.pendingRequestId, bookId: book.id } as ReadRequest), "অনুরোধটি বাতিল করা হয়েছে।")}>
          অনুরোধ বাতিল করুন
        </button>
      </>
    );
  } else if (book.pendingRequestId) {
    body = <Notice tone="warn">এই বইয়ের জন্য অন্য একজন পাঠকের অনুরোধ অপেক্ষায় আছে। কিছুদিন পর আবার দেখুন।</Notice>;
  } else if (!canRequestNow) {
    body = (
      <>
        <p className="nb-small" style={{ margin: 0 }}>
          বইটি এখন একজন পাঠকের কাছে আছে। <b>{left !== null ? bn(Math.max(left, 0)) : "—"} দিন</b> পর ({formatDate(book.holdUntil)}) আপনি পড়ার অনুরোধ পাঠাতে পারবেন।
        </p>
        <button className="button button-ghost" disabled>অনুরোধ এখনো খোলেনি</button>
      </>
    );
  } else if (!user) {
    body = (
      <>
        <p className="nb-small nb-muted" style={{ margin: 0 }}>বই সংগ্রহ করতে আগে বিনামূল্যে একটি অ্যাকাউন্ট খুলুন।</p>
        <div className="nb-row">
          <Link className="button button-primary" href={`/login?next=${encodeURIComponent(`/book?id=${book.id}`)}`}>লগইন করে সংগ্রহ করুন</Link>
          <Link className="button button-ghost" href="/register">অ্যাকাউন্ট খুলুন</Link>
        </div>
      </>
    );
  } else if (!profileComplete(profile)) {
    body = (
      <>
        <Notice tone="warn">সংগ্রহ করার আগে প্রোফাইলে আপনার মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন — যাতে বইটি আপনার কাছে পৌঁছানো যায়।</Notice>
        <Link className="button button-primary" href="/account?tab=profile">প্রোফাইল সম্পূর্ণ করুন</Link>
      </>
    );
  } else {
    body = (
      <>
        <p className="nb-small" style={{ margin: 0, lineHeight: 1.9 }}>
          {held
            ? <>বর্তমান পাঠকের সময় শেষ হয়েছে। অনুরোধ পাঠালে <b>{book.holderName}</b> বইটি আপনাকে দেবেন অথবা একবার ৩০ দিন সময় বাড়াতে পারবেন।</>
            : <>বিনামূল্যে সংগ্রহ করুন। বইটি হাতে পাওয়ার দিন থেকে <b>৯০ দিন</b> আপনার কাছে রাখতে পারবেন।</>}
        </p>
        <button className="button button-clay" disabled={busy}
          onClick={() => profile && run(() => requestBook(book, profile), held ? "অনুরোধ পাঠানো হয়েছে।" : "সংগ্রহের অনুরোধ পাঠানো হয়েছে! বইটি হস্তান্তরের জন্য শীঘ্রই আপনার সঙ্গে যোগাযোগ করা হবে।")}>
          {busy ? "পাঠানো হচ্ছে…" : held ? "পড়ার অনুরোধ পাঠান" : "সংগ্রহ করুন"}
        </button>
      </>
    );
  }

  return (
    <div className="nb-action-box">
      <div className="nb-row nb-row-between">
        <h3>{held ? "বইটি এখন কোথায়" : "বইটি তাকে আছে"}</h3>
        <span className="nb-small nb-muted">📍 {book.holderArea || "—"}</span>
      </div>
      <div className="nb-where">
        <span className="nb-where-icon">{held ? "📖" : "📚"}</span>
        <div>
          <b>{book.holderName}</b>
          <div className="nb-small nb-muted">
            {held ? <>{formatDate(book.holdSince)} থেকে পড়ছেন{book.extensions ? " · ৩০ দিন বাড়ানো হয়েছে" : ""}</> : "সংগ্রহের জন্য অপেক্ষায়"}
          </div>
        </div>
      </div>
      {held && (
        <div>
          <div className="nb-progress"><span style={{ width: `${pct}%` }} /></div>
          <div className="nb-row nb-row-between nb-small nb-muted" style={{ marginTop: 6 }}>
            <span>সময় শেষ: {formatDate(book.holdUntil)}</span>
            <span>{left !== null && left > 0 ? `${bn(left)} দিন বাকি` : "সময় শেষ"}</span>
          </div>
        </div>
      )}
      {body}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  );
}
