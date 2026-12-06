const steps = [
  { number: "০১", title: "বইয়ের খোঁজ দিন", description: "আপনার কাছে থাকা বইয়ের তথ্য যোগ করুন, অথবা যে বইটি পড়তে চান সেটি খুঁজুন।", icon: "book" },
  { number: "০২", title: "পাঠকের সঙ্গে যোগাযোগ", description: "বইয়ের মালিক বা আগ্রহী পাঠকের সঙ্গে সহজে যোগাযোগ করুন।", icon: "people" },
  { number: "০৩", title: "বই ভাগ করে নিন", description: "সুবিধামতো বই আদান-প্রদান করুন, পড়ুন, আবার অন্য পাঠকের কাছে পৌঁছে দিন।", icon: "heart" },
];

function BookMark() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M7 11.5c6.4-2.2 12.1-1.2 17 3v25c-4.9-4.2-10.6-5.2-17-3v-25Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M41 11.5c-6.4-2.2-12.1-1.2-17 3v25c4.9-4.2 10.6-5.2 17-3v-25Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 18c3.2-.7 6-.2 8.5 1.3M12 24c3.2-.7 6-.2 8.5 1.3M36 18c-3.2-.7-6-.2-8.5 1.3M36 24c-3.2-.7-6-.2-8.5 1.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function StepIcon({ type }: { type: string }) {
  if (type === "people") return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="12" cy="10" r="4" stroke="currentColor" strokeWidth="1.7"/><path d="M4.5 25c.7-4.5 3.2-6.8 7.5-6.8s6.8 2.3 7.5 6.8M22 7.5a3.5 3.5 0 0 1 0 6.8M23 19c2.8.7 4.3 2.7 4.7 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
  if (type === "heart") return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 26s-11-6.6-11-14a6 6 0 0 1 11-3.2A6 6 0 0 1 27 12c0 7.4-11 14-11 14Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M10 16h4l2-4 3 8 2-4h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 7.5c4.2-1.5 8-.8 11 2.5v16c-3-3.3-6.8-4-11-2.5v-16ZM27 7.5c-4.2-1.5-8-.8-11 2.5v16c3-3.3 6.8-4 11-2.5v-16Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg>;
}

export default function Home() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="নাগরিক বই — হোম">
          <span className="brand-mark"><BookMark /></span>
          <span className="brand-copy"><strong>নাগরিক বই</strong><small>NAGARIK BOI</small></span>
        </a>
        <nav className="main-nav" aria-label="প্রধান নেভিগেশন">
          <a href="#about">আমাদের ভাবনা</a>
          <a href="#how-it-works">যেভাবে কাজ করে</a>
          <a href="#community">কমিউনিটি</a>
        </nav>
        <a className="header-cta" href="#how-it-works">শুরু করুন <ArrowIcon /></a>
      </header>

      <section className="hero-section" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> বইয়ের জন্য, মানুষের জন্য</div>
          <h1>একটি বই।<br /><em>অনেক পাঠকের</em><br />অনেক গল্প।</h1>
          <p className="hero-description">আপনার পড়া বইটি হয়তো আরেকজনের নতুন প্রিয় বই হতে পারে। নাগরিক বই—পাঠক থেকে পাঠকের কাছে বই পৌঁছে দেওয়ার এক উন্মুক্ত কমিউনিটি।</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#how-it-works">কীভাবে কাজ করে <ArrowIcon /></a>
            <a className="text-link" href="#about">আমাদের সম্পর্কে <span>↗</span></a>
          </div>
          <div className="hero-note"><span className="note-icon">✳</span><span>বই কিনে নয়, বই ভাগ করে পড়ার আনন্দ।</span></div>
        </div>

        <div className="hero-art" aria-label="বই ও পাঠের একটি অলংকারমূলক চিত্র">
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
          <div className="art-stamp"><span>বই ভাগ<br />করে পড়ি</span><b>✳</b></div>
          <div className="art-caption caption-bottom">A COMMUNITY OF READERS</div>
        </div>
        <div className="hero-bottomline"><span>০১ / পরিচয়</span><span className="bottomline-rule" /><span>পাতা উল্টান, গল্প ছড়িয়ে দিন</span></div>
      </section>

      <section className="intro-section" id="about">
        <div className="section-kicker">নাগরিক বই সম্পর্কে</div>
        <div className="intro-grid">
          <h2>বইয়ের জীবন<br />শেষ হয় না <em>শেষ পাতায়।</em></h2>
          <div className="intro-copy">
            <p>একটি বই একজনের পড়া শেষ হলে, আরেকজনের পড়া শুরু হতে পারে। নাগরিক বই সেই সহজ ভাবনা থেকেই—যেখানে পাঠকেরা নিজেদের বই অন্যদের সঙ্গে ভাগ করে নেন, নতুন বইয়ের খোঁজ পান, আর বইকে ঘিরে তৈরি করেন পরিচিতির নতুন সেতু।</p>
            <p className="intro-signature">পড়ার আনন্দ ছড়িয়ে পড়ুক সবার মাঝে। <span>— নাগরিক বই</span></p>
          </div>
        </div>
        <div className="intro-divider"><span>✳</span></div>
      </section>

      <section className="steps-section" id="how-it-works">
        <div className="section-heading">
          <div><div className="section-kicker">সহজ তিনটি ধাপ</div><h2>বই ভাগ করা <em>এতটাই সহজ।</em></h2></div>
          <p>একটি ছোট্ট উদ্যোগ থেকেই শুরু হতে পারে অনেক বড় পাঠ-অভিযান।</p>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <div className="step-top"><span>{step.number}</span><span className="step-icon"><StepIcon type={step.icon} /></span></div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <div className="step-decoration">নাগরিক বই <span>✳</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="community-section" id="community">
        <div className="community-pattern" aria-hidden="true" />
        <div className="community-content">
          <div className="section-kicker light-kicker">একসঙ্গে পড়ি, একসঙ্গে এগোই</div>
          <h2>আপনার বইয়ের<br /><em>পরের পাঠক</em> অপেক্ষায় আছে।</h2>
          <p>বইয়ের গল্প শুধু নিজের কাছে আটকে রাখবেন না। আপনার পড়া বইটি অন্য কারও নতুন আবিষ্কার হয়ে উঠুক।</p>
          <a className="button button-light" href="#top">নাগরিক বই সম্পর্কে জানুন <ArrowIcon /></a>
        </div>
        <div className="community-quote"><span>“</span><p>বই ভাগ করলে<br />গল্প কমে না—<br /><em>বেড়ে যায়।</em></p><small>নাগরিক বইয়ের বিশ্বাস</small></div>
      </section>

      <footer className="site-footer">
        <a className="footer-brand" href="#top"><span className="footer-mark"><BookMark /></span><span><strong>নাগরিক বই</strong><small>NAGARIK BOI</small></span></a>
        <p>বইয়ের সঙ্গে, মানুষের পাশে।</p>
        <span className="copyright">© ২০২৬ নাগরিক বই</span>
      </footer>
    </main>
  );
}
