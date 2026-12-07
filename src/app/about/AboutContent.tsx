"use client";

import Link from "next/link";
import { PageHero } from "@/components/ui";
import { useLang } from "@/lib/i18n";

export function AboutContent() {
  const { t, lang } = useLang();
  return (
    <>
      <PageHero
        kicker={t("আমাদের কথা", "About us")}
        title={lang === "en" ? <>A book&apos;s life doesn&apos;t end <em>on the last page.</em></> : <>বইয়ের জীবন শেষ হয় না <em>শেষ পাতায়।</em></>}
      >
        {t(
          "নাগরিক বই একটি উন্মুক্ত, বিনামূল্যের কমিউনিটি লাইব্রেরি। একজনের পড়া শেষ হলে বইটি পৌঁছে যায় পরের পাঠকের হাতে।",
          "Nagarik Boi is an open, free community library. When one reader finishes a book, it goes on to the next reader.",
        )}
      </PageHero>
      <div className="nb-container">
        <div className="nb-grid-2">
          <div className="nb-card">
            <h2>{t("আমরা কী করি", "What we do")}</h2>
            <p className="nb-muted" style={{ lineHeight: 2 }}>
              {t(
                "নাগরিক বই লাইব্রেরির নিজস্ব বই এবং কমিউনিটির কন্ট্রিবিউটরদের দেওয়া বই এক জায়গায় তালিকাভুক্ত থাকে। যে কেউ অ্যাকাউন্ট খুলে বিনামূল্যে বই সংগ্রহ করতে পারেন, ৯০ দিন পড়তে পারেন, তারপর বইটি পরের পাঠকের হাতে তুলে দেন। প্রতিটি বই এখন কোথায়, কার কাছে — তা সবসময় দেখা যায়।",
                "Books owned by the Nagarik Boi library and books shared by community contributors are listed in one place. Anyone can open an account, collect a book for free, read it for 90 days, and then pass it on to the next reader. You can always see where each book is and who has it.",
              )}
            </p>
          </div>
          <div className="nb-card">
            <h2>{t("যোগাযোগ ও পরিচালনা", "Contact and management")}</h2>
            <p className="nb-muted" style={{ lineHeight: 2 }}>
              {t("নাগরিক বই প্ল্যাটফর্মটি পরিচালনা করছে", "The Nagarik Boi platform is managed by")}{" "}
              <a className="nb-ntecway" style={{ color: "var(--clay)" }} href="https://ntecway.com" target="_blank" rel="noopener noreferrer">Ntecway</a>
              {t("।", ".")}{" "}
              {t(
                "কোনো প্রশ্ন, পরামর্শ বা বই দান করতে চাইলে আমাদের সঙ্গে যোগাযোগ করুন।",
                "Get in touch with any questions or suggestions, or if you would like to donate books.",
              )}
            </p>
            <div className="nb-row">
              <Link className="button button-primary" href="/how-it-works">{t("নিয়মাবলী দেখুন", "See how it works")}</Link>
              <Link className="button button-ghost" href="/contribute">{t("বই দিন", "Give books")}</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
