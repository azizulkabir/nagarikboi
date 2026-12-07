"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { HomeLive, HomeSearch, HomeStats } from "@/components/HomeLive";

const steps = [
  { number: "০১", en: "01", title: "বইয়ের খোঁজ দিন", titleEn: "Find a book", description: "আপনার কাছে থাকা বইয়ের তথ্য যোগ করুন, অথবা যে বইটি পড়তে চান সেটি খুঁজুন।", descriptionEn: "Add the books you own, or search for the book you want to read.", icon: "book" },
  { number: "০২", en: "02", title: "পাঠকের সঙ্গে যোগাযোগ", titleEn: "Connect with readers", description: "বইয়ের মালিক বা আগ্রহী পাঠকের সঙ্গে সহজে যোগাযোগ করুন।", descriptionEn: "Easily get in touch with the book's owner or an interested reader.", icon: "people" },
  { number: "০৩", en: "03", title: "বই ভাগ করে নিন", titleEn: "Share the book", description: "সুবিধামতো বই আদান-প্রদান করুন, পড়ুন, আবার অন্য পাঠকের কাছে পৌঁছে দিন।", descriptionEn: "Swap books when it suits you, read, then pass them on to the next reader.", icon: "heart" },
];

function StepIcon({ type }: { type: string }) {
  if (type === "people") return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="12" cy="10" r="4" stroke="currentColor" strokeWidth="1.7"/><path d="M4.5 25c.7-4.5 3.2-6.8 7.5-6.8s6.8 2.3 7.5 6.8M22 7.5a3.5 3.5 0 0 1 0 6.8M23 19c2.8.7 4.3 2.7 4.7 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
  if (type === "heart") return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 26s-11-6.6-11-14a6 6 0 0 1 11-3.2A6 6 0 0 1 27 12c0 7.4-11 14-11 14Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M10 16h4l2-4 3 8 2-4h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 7.5c4.2-1.5 8-.8 11 2.5v16c-3-3.3-6.8-4-11-2.5v-16ZM27 7.5c-4.2-1.5-8-.8-11 2.5v16c3-3.3 6.8-4 11-2.5v-16Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg>;
}

export default function Home() {
  const { t, lang } = useLang();
  return (
    <main className="site-shell">

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> {t("বইয়ের জন্য, মানুষের জন্য", "For books, for people")}</div>
          {lang === "en"
            ? <h1>One book.<br /><em>Many readers,</em><br />many stories.</h1>
            : <h1>একটি বই।<br /><em>অনেক পাঠকের</em><br />অনেক গল্প।</h1>}
          <p className="hero-description">{t("আপনার পড়া বইটি হয়তো আরেকজনের নতুন প্রিয় বই হতে পারে। নাগরিক বই—পাঠক থেকে পাঠকের কাছে বই পৌঁছে দেওয়ার এক উন্মুক্ত কমিউনিটি।", "The book you have read could become someone else's new favourite. Nagarik Boi is an open community that passes books from reader to reader.")}</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/books">{t("বই খুঁজুন", "Find books")} <ArrowIcon /></Link>
            <Link className="text-link" href="/how-it-works">{t("কীভাবে কাজ করে", "How it works")} <span>↗</span></Link>
          </div>
          <div className="hero-note"><span className="note-icon">✳</span><span>{t("বই কিনে নয়, বই ভাগ করে পড়ার আনন্দ।", "The joy of sharing books, not buying them.")}</span></div>
        </div>

        <div className="hero-art" aria-label={t("বই ও পাঠের একটি অলংকারমূলক চিত্র", "Decorative illustration of books and reading")}>
          <div className="art-sun" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-caption caption-top">READ · SHARE · REPEAT</div>
          <div className="book-stack">
            <div className="book book-back"><span>গল্পের জানালা</span><i /></div>
            <div className="book book-middle"><span>অচেনা পথের গল্প</span><i /></div>
            <div className="book book-front"><span>পাতার ভাঁজে<br />নতুন পৃথিবী</span><i /><small>NAGARIK BOI</small></div>
          </div>
          <div className="art-leaf leaf-one">✳</div>
          <div className="art-leaf leaf-two">✳</div>
          <div className="art-stamp"><span>বই ভাগ<br />করে পড়ি</span><b>✳</b></div>
          <div className="art-caption caption-bottom">A COMMUNITY OF READERS</div>
        </div>
      </section>

      <HomeStats />

      <section className="intro-section" id="about">
        <div className="section-kicker">{t("নাগরিক বই সম্পর্কে", "About Nagarik Boi")}</div>
        <div className="intro-grid">
          {lang === "en"
            ? <h2>A book&apos;s life<br />doesn&apos;t end <em>on the last page.</em></h2>
            : <h2>বইয়ের জীবন<br />শেষ হয় না <em>শেষ পাতায়।</em></h2>}
          <div className="intro-copy">
            <p>{t("একটি বই একজনের পড়া শেষ হলে, আরেকজনের পড়া শুরু হতে পারে। নাগরিক বই সেই সহজ ভাবনা থেকেই—যেখানে পাঠকেরা নিজেদের বই অন্যদের সঙ্গে ভাগ করে নেন, নতুন বইয়ের খোঁজ পান, আর বইকে ঘিরে তৈরি করেন পরিচিতির নতুন সেতু।", "When one reader finishes a book, another can begin. Nagarik Boi grew from that simple idea — readers share their books with others, discover new ones, and build new friendships around books.")}</p>
            <p className="intro-signature">{t("পড়ার আনন্দ ছড়িয়ে পড়ুক সবার মাঝে।", "May the joy of reading reach everyone.")} <span>— {t("নাগরিক বই", "Nagarik Boi")}</span></p>
          </div>
        </div>
        <div className="intro-divider"><span>✳</span></div>
      </section>

      <HomeLive />

      <section className="steps-section" id="how-it-works">
        <div className="section-heading">
          <div><div className="section-kicker">{t("সহজ তিনটি ধাপ", "Three simple steps")}</div><h2>{t("বই ভাগ করা ", "Sharing books is ")}<em>{t("এতটাই সহজ।", "this easy.")}</em></h2></div>
          <p>{t("একটি ছোট্ট উদ্যোগ থেকেই শুরু হতে পারে অনেক বড় পাঠ-অভিযান।", "A small step can start a great reading journey.")}</p>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <div className="step-top"><span>{t(step.number, step.en)}</span><span className="step-icon"><StepIcon type={step.icon} /></span></div>
              <h3>{t(step.title, step.titleEn)}</h3>
              <p>{t(step.description, step.descriptionEn)}</p>
              <div className="step-decoration">{t("নাগরিক বই", "Nagarik Boi")} <span>✳</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="community-section" id="community">
        <div className="community-pattern" aria-hidden="true" />
        <div className="community-content">
          <div className="section-kicker light-kicker">{t("একসঙ্গে পড়ি, একসঙ্গে এগোই", "Read together, grow together")}</div>
          {lang === "en"
            ? <h2>Your book&apos;s<br /><em>next reader</em> is waiting.</h2>
            : <h2>আপনার বইয়ের<br /><em>পরের পাঠক</em> অপেক্ষায় আছে।</h2>}
          <p>{t("বইয়ের গল্প শুধু নিজের কাছে আটকে রাখবেন না। আপনার পড়া বইটি অন্য কারও নতুন আবিষ্কার হয়ে উঠুক।", "Don't keep a book's story to yourself. Let the book you read become someone else's new discovery.")}</p>
          <Link className="button button-light" href="/contribute">{t("কন্ট্রিবিউটর হোন", "Become a contributor")} <ArrowIcon /></Link>
        </div>
        <div className="community-quote"><span>“</span>{lang === "en"
          ? <p>Sharing a book<br />doesn&apos;t shrink its story—<br /><em>it grows.</em></p>
          : <p>বই ভাগ করলে<br />গল্প কমে না—<br /><em>বেড়ে যায়।</em></p>}<small>{t("নাগরিক বইয়ের বিশ্বাস", "What Nagarik Boi believes")}</small></div>
      </section>

    </main>
  );
}
