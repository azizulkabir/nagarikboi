"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { where } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";
import { RequestItem } from "@/components/RequestItem";
import { EmptyState, Field, Notice, RequireAuth } from "@/components/ui";
import { areaLabel, createBook, profileComplete, updateBook, updateProfile, watchBooks, watchRequests } from "@/lib/api";
import { bn, daysUntil, errorMessage, formatDate } from "@/lib/format";
import type { Book, ReadRequest, UserProfile } from "@/lib/types";

type Tab = "reading" | "incoming" | "outgoing" | "uploads" | "profile";

export function Account() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, profile, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = (params.get("tab") as Tab) || "reading";
  const setTab = (t: Tab) => router.replace(`${pathname}?tab=${t}`, { scroll: false });

  const [holding, setHolding] = useState<Book[]>([]);
  const [incoming, setIncoming] = useState<ReadRequest[]>([]);
  const [outgoing, setOutgoing] = useState<ReadRequest[]>([]);

  useEffect(() => {
    if (!user) return;
    const a = watchBooks([where("holderId", "==", user.uid)], setHolding);
    const b = watchRequests("holderId", user.uid, setIncoming);
    const c = watchRequests("requesterId", user.uid, setOutgoing);
    return () => { a(); b(); c(); };
  }, [user]);

  if (!user) return null;
  if (!profile) {
    return <div className="nb-container nb-narrow"><Notice tone="warn">প্রোফাইল তৈরি হচ্ছে… কিছুক্ষণ পর পাতাটি আবার লোড করুন।</Notice></div>;
  }

  const reading = holding.filter((b) => b.status === "with_reader");
  const pendingIn = incoming.filter((r) => r.status === "pending");
  const tabs: [Tab, string, number?][] = [
    ["reading", "আমার কাছে থাকা বই", reading.length],
    ["incoming", "আসা অনুরোধ", pendingIn.length],
    ["outgoing", "আমার অনুরোধ"],
    ["uploads", profile.isContributor ? "আমার আপলোড" : "কন্ট্রিবিউটর"],
    ["profile", "প্রোফাইল"],
  ];

  return (
    <div className="nb-container">
      <div className="nb-row nb-row-between" style={{ alignItems: "flex-end", marginBottom: 26 }}>
        <div>
          <div className="section-kicker"><span className="eyebrow-line" /> আমার অ্যাকাউন্ট</div>
          <h1 style={{ margin: "12px 0 4px", fontSize: 38 }}>{profile.name}</h1>
          <div className="nb-row nb-small nb-muted">
            <span>{profile.email}</span>
            {profile.isContributor && <span className="nb-pill">কন্ট্রিবিউটর @{profile.contributorUsername}</span>}
            {isAdmin && <span className="nb-pill nb-pill-dark">{profile.role === "superadmin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"}</span>}
          </div>
        </div>
        <div className="nb-row">
          {isAdmin && <Link className="button button-primary button-sm" href="/admin">অ্যাডমিন প্যানেল</Link>}
          <button className="button button-ghost button-sm" onClick={() => logout().then(() => router.push("/"))}>লগআউট</button>
        </div>
      </div>

      {!profileComplete(profile) && tab !== "profile" && (
        <div style={{ marginBottom: 20 }}>
          <Notice tone="warn">বই সংগ্রহ করতে প্রোফাইলে মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন। <button className="text-link" style={{ background: "none", border: 0, cursor: "pointer", fontFamily: "inherit" }} onClick={() => setTab("profile")}>এখনই যোগ করুন →</button></Notice>
        </div>
      )}

      <div className="nb-tabs" role="tablist">
        {tabs.map(([key, label, count]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={`nb-tab ${tab === key ? "is-active" : ""}`} onClick={() => setTab(key)}>
            {label}{count ? <span className="nb-tab-count">{bn(count)}</span> : null}
          </button>
        ))}
      </div>

      <div className="nb-fade-in" key={tab}>
        {tab === "reading" && <Reading books={reading} />}
        {tab === "incoming" && (
          incoming.length ? (
            <div className="nb-list">
              <Notice tone="info">কেউ বই চাইলে বইটি তাঁর হাতে দিয়ে ‘হস্তান্তর করেছি’ চাপুন। পাঠকের কাছে থাকা বইয়ের ক্ষেত্রে একবার ‘আরও ৩০ দিন রাখুন’ বেছে নিতে পারেন।</Notice>
              {incoming.map((r) => <RequestItem key={r.id} req={r} as="holder" />)}
            </div>
          ) : <EmptyState title="কোনো অনুরোধ আসেনি">আপনার কাছে থাকা বই কেউ চাইলে এখানে দেখাবে।</EmptyState>
        )}
        {tab === "outgoing" && (
          outgoing.length ? (
            <div className="nb-list">{outgoing.map((r) => <RequestItem key={r.id} req={r} as="requester" />)}</div>
          ) : <EmptyState title="আপনি এখনো কোনো বই চাননি"><Link className="button button-primary" href="/books">বই খুঁজুন</Link></EmptyState>
        )}
        {tab === "uploads" && <Uploads profile={profile} />}
        {tab === "profile" && <ProfileForm profile={profile} />}
      </div>
    </div>
  );
}

function Reading({ books }: { books: Book[] }) {
  if (!books.length) {
    return <EmptyState title="এখন আপনার কাছে কোনো বই নেই"><p>পছন্দের বই খুঁজে সংগ্রহ করুন।</p><Link className="button button-primary" href="/books">বই খুঁজুন</Link></EmptyState>;
  }
  return (
    <div className="nb-list">
      {books.map((b) => {
        const left = daysUntil(b.holdUntil);
        return (
          <div className="nb-list-item" key={b.id}>
            <div className="nb-list-thumb"><BookCover title={b.title} url={b.coverUrl} width={160} /></div>
            <div>
              <h4><Link href={`/book?id=${b.id}`}>{b.title}</Link></h4>
              <p>{b.author} · {formatDate(b.holdSince)} থেকে আপনার কাছে</p>
              <p>
                {left !== null && left > 0
                  ? <>আরও <b>{bn(left)} দিন</b> রাখতে পারবেন ({formatDate(b.holdUntil)} পর্যন্ত)</>
                  : <>নির্ধারিত সময় শেষ — এখন অন্য পাঠক অনুরোধ করতে পারবেন</>}
                {b.pendingRequestId && <> · <span className="nb-pill nb-pill-gold">{b.pendingRequesterName} অনুরোধ করেছেন</span></>}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Uploads({ profile }: { profile: UserProfile }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [editing, setEditing] = useState<Book | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!profile.isContributor) return;
    return watchBooks([where("ownerId", "==", profile.uid), where("ownerType", "==", "contributor")], (list) =>
      setBooks(list.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0))),
    );
  }, [profile.uid, profile.isContributor]);

  if (!profile.isContributor) {
    return (
      <EmptyState title="নিজের বই দিয়ে কন্ট্রিবিউটর হোন">
        <p>কন্ট্রিবিউটর হলে নিজের লাইব্রেরির বই আপলোড করতে পারবেন এবং দেখতে পাবেন সেগুলো এখন কোথায় আছে।</p>
        <Link className="button button-primary" href="/contribute">কন্ট্রিবিউটর হোন</Link>
      </EmptyState>
    );
  }

  if (adding || editing) {
    return (
      <div className="nb-card">
        <div className="nb-card-title"><h2>{editing ? "বইয়ের তথ্য সম্পাদনা" : "নতুন বই আপলোড"}</h2></div>
        <BookForm
          initial={editing}
          submitLabel={editing ? "পরিবর্তন সংরক্ষণ করুন" : "বই আপলোড করুন"}
          onCancel={() => { setAdding(false); setEditing(null); }}
          onSave={async (input) => {
            if (editing) { await updateBook(editing.id, input); setEditing(null); }
            else await createBook(input, profile, "contributor");
          }}
        />
      </div>
    );
  }

  const out = books.filter((b) => b.holderId !== profile.uid).length;
  return (
    <div className="nb-stack">
      <div className="nb-row nb-row-between">
        <p className="nb-muted" style={{ margin: 0 }}>আপনি {bn(books.length)}টি বই দিয়েছেন — এর মধ্যে {bn(out)}টি এখন অন্য পাঠকের কাছে।</p>
        <button className="button button-primary" onClick={() => setAdding(true)}>+ নতুন বই আপলোড</button>
      </div>
      {books.length ? (
        <div className="nb-table-wrap">
          <table className="nb-table">
            <thead><tr><th>বই</th><th>এখন কার কাছে</th><th>কোথায়</th><th>সময়</th><th>হাতবদল</th><th></th></tr></thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td><div className="nb-cell-book"><div className="nb-mini-cover"><BookCover title={b.title} url={b.coverUrl} width={80} /></div><div><Link href={`/book?id=${b.id}`}><b>{b.title}</b></Link><div className="nb-small nb-muted">{b.author}</div></div></div></td>
                  <td>{b.holderId === profile.uid ? <span className="nb-pill">আমার কাছে</span> : b.holderName}</td>
                  <td>{b.holderArea || "—"}</td>
                  <td className="nb-small">{b.status === "with_reader" ? <>{formatDate(b.holdUntil)} পর্যন্ত</> : "তাকে আছে"}</td>
                  <td>{bn(b.timesCollected ?? 0)} বার</td>
                  <td><button className="button button-ghost button-sm" onClick={() => setEditing(b)}>সম্পাদনা</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="এখনো কোনো বই আপলোড করেননি">প্রথম বইটি যোগ করে শুরু করুন।</EmptyState>
      )}
    </div>
  );
}

function ProfileForm({ profile }: { profile: UserProfile }) {
  const [form, setForm] = useState({
    name: profile.name, phone: profile.phone, district: profile.district, area: profile.area, address: profile.address,
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await updateProfile(profile.uid, form);
      setMsg({ tone: "ok", text: "প্রোফাইল সংরক্ষণ করা হয়েছে।" });
    } catch (err) {
      setMsg({ tone: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="nb-card nb-form" style={{ maxWidth: 760 }} onSubmit={submit}>
      <div className="nb-grid-2">
        <Field label="নাম *"><input className="nb-input" value={form.name} onChange={set("name")} required maxLength={100} /></Field>
        <Field label="মোবাইল নম্বর *" hint="শুধু বই হস্তান্তরের জন্য অপর পাঠক দেখতে পাবেন।"><input className="nb-input" value={form.phone} onChange={set("phone")} required maxLength={30} inputMode="tel" /></Field>
        <Field label="জেলা *"><input className="nb-input" value={form.district} onChange={set("district")} required maxLength={80} placeholder="যেমন ঢাকা" /></Field>
        <Field label="এলাকা / থানা *" hint="বইটি কোথায় আছে — সবাই এই এলাকাটুকু দেখবেন।"><input className="nb-input" value={form.area} onChange={set("area")} required maxLength={120} placeholder="যেমন মিরপুর" /></Field>
      </div>
      <Field label="পূর্ণ ঠিকানা" hint="ঐচ্ছিক। কাউকে দেখানো হয় না।"><textarea className="nb-textarea" style={{ minHeight: 80 }} value={form.address} onChange={set("address")} maxLength={300} /></Field>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="nb-row">
        <button className="button button-primary" disabled={busy}>{busy ? "সংরক্ষণ হচ্ছে…" : "প্রোফাইল সংরক্ষণ"}</button>
        <span className="nb-small nb-muted">বর্তমান এলাকা: {areaLabel(profile) || "—"}</span>
      </div>
    </form>
  );
}
