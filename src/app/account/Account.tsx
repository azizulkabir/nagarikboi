"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { where } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";
import { RequestItem } from "@/components/RequestItem";
import { markDeclinedSeen, unseenDeclined } from "@/lib/alerts";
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
  const { t } = useLang();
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

  // Opening "My requests" counts as having seen any declined requests.
  useEffect(() => {
    if (user && tab === "outgoing") markDeclinedSeen(user.uid, outgoing.filter((r) => r.status === "declined").map((r) => r.id));
  }, [user, tab, outgoing]);

  if (!user) return null;
  if (!profile) {
    return <div className="nb-container nb-narrow"><Notice tone="warn">{t("প্রোফাইল তৈরি হচ্ছে… কিছুক্ষণ পর পাতাটি আবার লোড করুন।", "Your profile is being created… please reload the page in a moment.")}</Notice></div>;
  }

  const reading = holding.filter((b) => b.status === "with_reader");
  const pendingIn = incoming.filter((r) => r.status === "pending" || r.status === "accepted");
  const outNeeds = outgoing.filter((r) => r.status === "accepted").length + unseenDeclined(user.uid, outgoing).length;
  const tabs: [Tab, string, number?][] = [
    ["reading", t("আমার কাছে থাকা বই", "Books with me"), reading.length],
    ["incoming", t("আসা অনুরোধ", "Incoming requests"), pendingIn.length],
    ["outgoing", t("আমার অনুরোধ", "My requests"), outNeeds],
    ["uploads", profile.isContributor ? t("আমার আপলোড", "My uploads") : t("কন্ট্রিবিউটর", "Contributor")],
    ["profile", t("প্রোফাইল", "Profile")],
  ];

  return (
    <div className="nb-container">
      <div className="nb-row nb-row-between" style={{ alignItems: "flex-end", marginBottom: 26 }}>
        <div>
          <div className="section-kicker">{t("আমার অ্যাকাউন্ট", "My account")}</div>
          <h1 style={{ margin: "12px 0 4px", fontSize: 38 }}>{profile.name}</h1>
          <div className="nb-row nb-small nb-muted">
            <span>{profile.email}</span>
            {profile.isContributor && <span className="nb-pill">{t("কন্ট্রিবিউটর", "Contributor")} @{profile.contributorUsername}</span>}
            {isAdmin && <span className="nb-pill nb-pill-dark">{profile.role === "superadmin" ? t("সুপার অ্যাডমিন", "Super admin") : t("অ্যাডমিন", "Admin")}</span>}
          </div>
        </div>
        <div className="nb-row">
          {isAdmin && <Link className="button button-primary button-sm" href="/admin">{t("অ্যাডমিন প্যানেল", "Admin panel")}</Link>}
          <button className="button button-ghost button-sm" onClick={() => logout().then(() => router.push("/"))}>{t("লগআউট", "Log out")}</button>
        </div>
      </div>

      {!profileComplete(profile) && tab !== "profile" && (
        <div style={{ marginBottom: 20 }}>
          <Notice tone="warn">{t("বই সংগ্রহ করতে প্রোফাইলে মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন।", "To collect books, add your mobile number, district and area to your profile.")} <button className="text-link" style={{ background: "none", border: 0, cursor: "pointer", fontFamily: "inherit" }} onClick={() => setTab("profile")}>{t("এখনই যোগ করুন", "Add now")}</button></Notice>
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
              <Notice tone="info">{t("কেউ বই চাইলে প্রথমে অনুরোধটি গ্রহণ করুন অথবা কারণ লিখে ফিরিয়ে দিন। গ্রহণ করলে পাঠক একটি পিন পাবেন। বই হাতে দেওয়ার সময় পাঠকের কাছ থেকে সেই পিন নিয়ে এখানে লিখুন, তখনই হস্তান্তর সম্পন্ন হবে। পাঠকের কাছে থাকা বইয়ের ক্ষেত্রে একবার ‘আরও ৩০ দিন রাখুন’ বেছে নিতে পারেন।", "When someone asks for a book, first accept the request or decline it with a reason. Once you accept, the reader gets a PIN. When you give the book, ask for that PIN and enter it here to complete the handover. For a book you are reading, you can choose ‘Keep 30 more days’ once.")}</Notice>
              {incoming.map((r) => <RequestItem key={r.id} req={r} as="holder" />)}
            </div>
          ) : <EmptyState title={t("কোনো অনুরোধ আসেনি", "No requests yet")}>{t("আপনার কাছে থাকা বই কেউ চাইলে এখানে দেখাবে।", "When someone asks for a book you have, it shows up here.")}</EmptyState>
        )}
        {tab === "outgoing" && (
          outgoing.length ? (
            <div className="nb-list">{outgoing.map((r) => <RequestItem key={r.id} req={r} as="requester" />)}</div>
          ) : <EmptyState title={t("আপনি এখনো কোনো বই চাননি", "You haven't requested any books yet")}><Link className="button button-primary" href="/books">{t("বই খুঁজুন", "Find books")}</Link></EmptyState>
        )}
        {tab === "uploads" && <Uploads profile={profile} />}
        {tab === "profile" && <ProfileForm profile={profile} />}
      </div>
    </div>
  );
}

function Reading({ books }: { books: Book[] }) {
  const { t } = useLang();
  if (!books.length) {
    return <EmptyState title={t("এখন আপনার কাছে কোনো বই নেই", "You don't have any books right now")}><p>{t("পছন্দের বই খুঁজে সংগ্রহ করুন।", "Find a book you like and collect it.")}</p><Link className="button button-primary" href="/books">{t("বই খুঁজুন", "Find books")}</Link></EmptyState>;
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
              <p>{b.author} · {t(`${formatDate(b.holdSince)} থেকে আপনার কাছে`, `with you since ${formatDate(b.holdSince)}`)}</p>
              <p>
                {left !== null && left > 0
                  ? <>{t("আরও", "You can keep it")} <b>{bn(left)} {t("দিন", "more days")}</b> {t(`রাখতে পারবেন (${formatDate(b.holdUntil)} পর্যন্ত)`, `(until ${formatDate(b.holdUntil)})`)}</>
                  : <>{t("নির্ধারিত সময় শেষ — এখন অন্য পাঠক অনুরোধ করতে পারবেন", "Your time is up — other readers can now request it")}</>}
                {b.pendingRequestId && <> · <span className="nb-pill nb-pill-gold">{b.pendingRequesterName} {t("অনুরোধ করেছেন", "requested it")}</span></>}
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
  const { t } = useLang();

  useEffect(() => {
    if (!profile.isContributor) return;
    return watchBooks([where("ownerId", "==", profile.uid), where("ownerType", "==", "contributor")], (list) =>
      setBooks(list.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0))),
    );
  }, [profile.uid, profile.isContributor]);

  if (!profile.isContributor) {
    return (
      <EmptyState title={t("নিজের বই দিয়ে কন্ট্রিবিউটর হোন", "Become a contributor with your own books")}>
        <p>{t("কন্ট্রিবিউটর হলে নিজের লাইব্রেরির বই আপলোড করতে পারবেন এবং দেখতে পাবেন সেগুলো এখন কোথায় আছে।", "As a contributor you can upload books from your own library and see where they are now.")}</p>
        <Link className="button button-primary" href="/contribute">{t("কন্ট্রিবিউটর হোন", "Become a contributor")}</Link>
      </EmptyState>
    );
  }

  if (adding || editing) {
    return (
      <div className="nb-card">
        <div className="nb-card-title"><h2>{editing ? t("বইয়ের তথ্য সম্পাদনা", "Edit book details") : t("নতুন বই আপলোড", "Upload a new book")}</h2></div>
        <BookForm
          initial={editing}
          submitLabel={editing ? t("পরিবর্তন সংরক্ষণ করুন", "Save changes") : t("বই আপলোড করুন", "Upload book")}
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
        <p className="nb-muted" style={{ margin: 0 }}>{t(`আপনি ${bn(books.length)}টি বই দিয়েছেন — এর মধ্যে ${bn(out)}টি এখন অন্য পাঠকের কাছে।`, `You have shared ${books.length} books — ${out} of them are with other readers now.`)}</p>
        <button className="button button-primary" onClick={() => setAdding(true)}>+ {t("নতুন বই আপলোড", "Upload a new book")}</button>
      </div>
      {books.length ? (
        <div className="nb-table-wrap">
          <table className="nb-table">
            <thead><tr><th>{t("বই", "Book")}</th><th>{t("এখন কার কাছে", "Who has it")}</th><th>{t("কোথায়", "Where")}</th><th>{t("সময়", "Until")}</th><th>{t("হাতবদল", "Handovers")}</th><th></th></tr></thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td><div className="nb-cell-book"><div className="nb-mini-cover"><BookCover title={b.title} url={b.coverUrl} width={80} /></div><div><Link href={`/book?id=${b.id}`}><b>{b.title}</b></Link><div className="nb-small nb-muted">{b.author}</div></div></div></td>
                  <td>{b.holderId === profile.uid ? <span className="nb-pill">{t("আমার কাছে", "With me")}</span> : b.holderName}</td>
                  <td>{b.holderArea || "—"}</td>
                  <td className="nb-small">{b.status === "with_reader" ? t(`${formatDate(b.holdUntil)} পর্যন্ত`, `until ${formatDate(b.holdUntil)}`) : t("তাকে আছে", "On the shelf")}</td>
                  <td>{bn(b.timesCollected ?? 0)}{t(" বার", "×")}</td>
                  <td><button className="button button-ghost button-sm" onClick={() => setEditing(b)}>{t("সম্পাদনা", "Edit")}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title={t("এখনো কোনো বই আপলোড করেননি", "You haven't uploaded any books yet")}>{t("প্রথম বইটি যোগ করে শুরু করুন।", "Start by adding your first book.")}</EmptyState>
      )}
    </div>
  );
}

function ProfileForm({ profile }: { profile: UserProfile }) {
  const { t } = useLang();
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
      setMsg({ tone: "ok", text: t("প্রোফাইল সংরক্ষণ করা হয়েছে।", "Profile saved.") });
    } catch (err) {
      setMsg({ tone: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="nb-card nb-form" style={{ maxWidth: 760 }} onSubmit={submit}>
      <div className="nb-grid-2">
        <Field label={t("নাম *", "Name *")}><input className="nb-input" value={form.name} onChange={set("name")} required maxLength={100} /></Field>
        <Field label={t("মোবাইল নম্বর *", "Mobile number *")} hint={t("শুধু বই হস্তান্তরের জন্য অপর পাঠক দেখতে পাবেন।", "Only shown to the other reader, to arrange a handover.")}><input className="nb-input" value={form.phone} onChange={set("phone")} required maxLength={30} inputMode="tel" /></Field>
        <Field label={t("জেলা *", "District *")}><input className="nb-input" value={form.district} onChange={set("district")} required maxLength={80} placeholder={t("যেমন ঢাকা", "e.g. Dhaka")} /></Field>
        <Field label={t("এলাকা / থানা *", "Area / thana *")} hint={t("বইটি কোথায় আছে — সবাই এই এলাকাটুকু দেখবেন।", "Everyone sees this area as where the book is.")}><input className="nb-input" value={form.area} onChange={set("area")} required maxLength={120} placeholder={t("যেমন মিরপুর", "e.g. Mirpur")} /></Field>
      </div>
      <Field label={t("পূর্ণ ঠিকানা", "Full address")} hint={t("ঐচ্ছিক। কাউকে দেখানো হয় না।", "Optional. Never shown to anyone.")}><textarea className="nb-textarea" style={{ minHeight: 80 }} value={form.address} onChange={set("address")} maxLength={300} /></Field>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="nb-row">
        <button className="button button-primary" disabled={busy}>{busy ? t("সংরক্ষণ হচ্ছে…", "Saving…") : t("প্রোফাইল সংরক্ষণ", "Save profile")}</button>
        <span className="nb-small nb-muted">{t("বর্তমান এলাকা:", "Current area:")} {areaLabel(profile) || "—"}</span>
      </div>
    </form>
  );
}
