import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "আমাদের কথা" };

export default function AboutPage() {
  return (
    <>
      <PageHero kicker="আমাদের কথা" title={<>বইয়ের জীবন শেষ হয় না <em>শেষ পাতায়।</em></>}>
        নাগরিক বই একটি উন্মুক্ত, বিনামূল্যের কমিউনিটি লাইব্রেরি। একজনের পড়া শেষ হলে বইটি পৌঁছে যায় পরের পাঠকের হাতে।
      </PageHero>
      <div className="nb-container">
        <div className="nb-grid-2">
          <div className="nb-card">
            <h2>আমরা কী করি</h2>
            <p className="nb-muted" style={{ lineHeight: 2 }}>
              নাগরিক বই লাইব্রেরির নিজস্ব বই এবং কমিউনিটির কন্ট্রিবিউটরদের দেওয়া বই এক জায়গায় তালিকাভুক্ত থাকে। যে কেউ অ্যাকাউন্ট খুলে বিনামূল্যে বই সংগ্রহ করতে পারেন, ৯০ দিন পড়তে পারেন, তারপর বইটি পরের পাঠকের হাতে তুলে দেন। প্রতিটি বই এখন কোথায়, কার কাছে — তা সবসময় দেখা যায়।
            </p>
          </div>
          <div className="nb-card">
            <h2>যোগাযোগ ও পরিচালনা</h2>
            <p className="nb-muted" style={{ lineHeight: 2 }}>
              নাগরিক বই প্ল্যাটফর্মটি পরিচালনা করছে{" "}
              <a className="nb-ntecway" style={{ color: "var(--clay)" }} href="https://ntecway.com" target="_blank" rel="noopener noreferrer">Ntecway</a>।
              কোনো প্রশ্ন, পরামর্শ বা বই দান করতে চাইলে আমাদের সঙ্গে যোগাযোগ করুন।
            </p>
            <div className="nb-row">
              <Link className="button button-primary" href="/how-it-works">নিয়মাবলী দেখুন</Link>
              <Link className="button button-ghost" href="/contribute">বই দিন</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
