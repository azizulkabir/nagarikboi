"use client";

import Link from "next/link";
import { PageHero } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { bn } from "@/lib/format";

const rules = [
  {
    t: "বিনামূল্যে অ্যাকাউন্ট খুলুন",
    te: "Open a free account",
    d: "বই সংগ্রহ করতে প্রথমে একটি অ্যাকাউন্ট খুলুন এবং প্রোফাইলে মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন। এতে বই আপনার হাতে পৌঁছানো সহজ হয়।",
    de: "To collect books, first open an account and add your mobile number, district and area to your profile. This makes it easy for books to reach you.",
  },
  {
    t: "বই খুঁজে ‘সংগ্রহ করুন’",
    te: "Find a book and tap ‘Collect’",
    d: "ক্যাটাগরি, লেখক, বইয়ের নাম বা প্রকাশের সাল দিয়ে বই খুঁজুন। তাকে থাকা বইয়ে ‘সংগ্রহ করুন’ চাপলে বইটির বর্তমান রক্ষকের কাছে অনুরোধ যাবে।",
    de: "Search by category, author, title or year of publication. Tapping ‘Collect’ on a book sends a request to the person who has it now.",
  },
  {
    t: "হাতে পেলেই ৯০ দিন আপনার",
    te: "Once it's yours, you have 90 days",
    d: "বইটি হস্তান্তর হওয়ার দিন থেকে ৯০ দিন পর্যন্ত বইটি আপনার কাছে রেখে নিশ্চিন্তে পড়তে পারবেন। এই সময়ে কেউ বইটি চাইতে পারবেন না।",
    de: "From the day the book is handed to you, you can keep it and read in peace for 90 days. Nobody can ask for it during this time.",
  },
  {
    t: "৯০ দিন পর অন্য পাঠক অনুরোধ করতে পারবেন",
    te: "After 90 days, others can request it",
    d: "৯০ দিন শেষ হলে অন্য যেকোনো পাঠক বইটি পড়ার অনুরোধ পাঠাতে পারবেন। বইটি এখন কার কাছে, কোন এলাকায় আছে — তা সবাই দেখতে পাবেন।",
    de: "After 90 days, any other reader can send a request to read the book. Everyone can see who has the book now and in which area.",
  },
  {
    t: "বইটি পরের পাঠককে দিন",
    te: "Pass the book to the next reader",
    d: "অনুরোধ এলে আপনি তা গ্রহণ করবেন, অথবা কারণ লিখে ফিরিয়ে দেবেন। গ্রহণ করলে নতুন পাঠক একটি গোপন পিন পান। দেখা করে বা ডেলিভারিতে বই পাঠানোর পর পাঠক সেই পিন আপনাকে দেবেন, আর আপনি পিনটি লিখলেই হস্তান্তর সম্পন্ন হবে। তখন থেকেই নতুন পাঠকের ৯০ দিন শুরু।",
    de: "When a request comes in, accept it or decline it with a reason. Once accepted, the new reader gets a private PIN. After you meet or send the book by delivery, the reader gives you that PIN, and entering it completes the handover. The new reader's 90 days start then.",
  },
  {
    t: "দরকার হলে আরও ৩০ দিন",
    te: "30 more days if you need them",
    d: "পড়া শেষ না হলে অনুরোধ আসার পর একবার আরও ৩০ দিন সময় বাড়িয়ে নিতে পারবেন। এরপর পরের অনুরোধে বইটি অবশ্যই দিতে হবে।",
    de: "If you haven't finished, you can extend once by 30 days after a request arrives. After that, you must give the book at the next request.",
  },
];

export function RulesContent() {
  const { t, lang } = useLang();
  return (
    <>
      <PageHero
        kicker={t("নাগরিক বইয়ের নিয়মাবলী", "How Nagarik Boi works")}
        title={lang === "en" ? <>One book, in the hands of <em>many readers.</em></> : <>একটি বই, <em>অনেক পাঠকের</em> হাতে।</>}
      >
        {t(
          "বই কারও একার নয়। প্রতিটি বই পাঠক থেকে পাঠকের হাতে ঘুরে বেড়ায় — সহজ কয়েকটি নিয়ম মেনে।",
          "A book belongs to no one alone. Every book travels from reader to reader — following a few simple rules.",
        )}
      </PageHero>
      <div className="nb-container">
        <div className="nb-row nb-big-stats" style={{ gap: 40, marginBottom: 40 }}>
          <div><div className="nb-big-num">{bn(90)}</div><div className="nb-muted">{t("দিন পর্যন্ত বই আপনার কাছে", "days with you")}</div></div>
          <div><div className="nb-big-num">+{bn(30)}</div><div className="nb-muted">{t("দিন একবার বাড়ানো যায়", "days, one extension")}</div></div>
          <div><div className="nb-big-num">{bn(0)}৳</div><div className="nb-muted">{t("কোনো খরচ নেই", "no cost at all")}</div></div>
        </div>
        <div className="nb-rules">
          {rules.map((r, i) => (
            <article className="nb-rule" key={r.t}>
              <span className="nb-rule-num">{bn(String(i + 1).padStart(2, "0"))}</span>
              <h3>{t(r.t, r.te)}</h3>
              <p>{t(r.d, r.de)}</p>
            </article>
          ))}
        </div>
        <div className="nb-card" style={{ marginTop: 40 }}>
          <h2>{t("নিজের বই দিয়ে কন্ট্রিবিউটর হোন", "Become a contributor with your own books")}</h2>
          <p className="nb-muted" style={{ lineHeight: 1.9 }}>
            {t(
              "আপনার নিজের লাইব্রেরির বইগুলো নাগরিক বইয়ে যোগ করতে পারেন। কন্ট্রিবিউটর হিসেবে আপনার একটি ইউজারনেম থাকবে, আর প্রোফাইল থেকে দেখতে পাবেন আপনার কোন বই এখন কার কাছে, কোথায় আছে।",
              "You can add books from your own library to Nagarik Boi. As a contributor you get a username, and your profile shows who has each of your books now, and where.",
            )}
          </p>
          <div className="nb-row">
            <Link className="button button-primary" href="/contribute">{t("কন্ট্রিবিউটর হোন", "Become a contributor")}</Link>
            <Link className="button button-ghost" href="/books">{t("বই খুঁজুন", "Find books")}</Link>
          </div>
        </div>
      </div>
    </>
  );
}
