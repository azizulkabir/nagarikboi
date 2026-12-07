import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "নিয়মাবলী" };

const rules = [
  { n: "০১", t: "বিনামূল্যে অ্যাকাউন্ট খুলুন", d: "বই সংগ্রহ করতে প্রথমে একটি অ্যাকাউন্ট খুলুন এবং প্রোফাইলে মোবাইল নম্বর, জেলা ও এলাকা যোগ করুন। এতে বই আপনার হাতে পৌঁছানো সহজ হয়।" },
  { n: "০২", t: "বই খুঁজে ‘সংগ্রহ করুন’", d: "ক্যাটাগরি, লেখক, বইয়ের নাম বা প্রকাশের সাল দিয়ে বই খুঁজুন। তাকে থাকা বইয়ে ‘সংগ্রহ করুন’ চাপলে বইটির বর্তমান রক্ষকের কাছে অনুরোধ যাবে।" },
  { n: "০৩", t: "হাতে পেলেই ৯০ দিন আপনার", d: "বইটি হস্তান্তর হওয়ার দিন থেকে ৯০ দিন পর্যন্ত বইটি আপনার কাছে রেখে নিশ্চিন্তে পড়তে পারবেন। এই সময়ে কেউ বইটি চাইতে পারবেন না।" },
  { n: "০৪", t: "৯০ দিন পর অন্য পাঠক অনুরোধ করতে পারবেন", d: "৯০ দিন শেষ হলে অন্য যেকোনো পাঠক বইটি পড়ার অনুরোধ পাঠাতে পারবেন। বইটি এখন কার কাছে, কোন এলাকায় আছে — তা সবাই দেখতে পাবেন।" },
  { n: "০৫", t: "বইটি পরের পাঠককে দিন", d: "অনুরোধ এলে আপনি বইটি পরের পাঠকের হাতে তুলে দিতে বাধ্য থাকবেন। হস্তান্তরের পর ‘হস্তান্তর করেছি’ চাপুন — নতুন পাঠকের ৯০ দিন শুরু হবে।" },
  { n: "০৬", t: "দরকার হলে আরও ৩০ দিন", d: "পড়া শেষ না হলে অনুরোধ আসার পর একবার আরও ৩০ দিন সময় বাড়িয়ে নিতে পারবেন। এরপর পরের অনুরোধে বইটি অবশ্যই দিতে হবে।" },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero kicker="নাগরিক বইয়ের নিয়মাবলী" title={<>একটি বই, <em>অনেক পাঠকের</em> হাতে।</>}>
        বই কারও একার নয়। প্রতিটি বই পাঠক থেকে পাঠকের হাতে ঘুরে বেড়ায় — সহজ কয়েকটি নিয়ম মেনে।
      </PageHero>
      <div className="nb-container">
        <div className="nb-row" style={{ gap: 40, marginBottom: 40 }}>
          <div><div className="nb-big-num">৯০</div><div className="nb-muted">দিন পর্যন্ত বই আপনার কাছে</div></div>
          <div><div className="nb-big-num">+৩০</div><div className="nb-muted">দিন একবার বাড়ানো যায়</div></div>
          <div><div className="nb-big-num">০৳</div><div className="nb-muted">কোনো খরচ নেই</div></div>
        </div>
        <div className="nb-rules">
          {rules.map((r) => (
            <article className="nb-rule" key={r.n}>
              <span className="nb-rule-num">{r.n}</span>
              <h3>{r.t}</h3>
              <p>{r.d}</p>
            </article>
          ))}
        </div>
        <div className="nb-card" style={{ marginTop: 40 }}>
          <h2>নিজের বই দিয়ে কন্ট্রিবিউটর হোন</h2>
          <p className="nb-muted" style={{ lineHeight: 1.9 }}>
            আপনার নিজের লাইব্রেরির বইগুলো নাগরিক বইয়ে যোগ করতে পারেন। কন্ট্রিবিউটর হিসেবে আপনার একটি ইউজারনেম থাকবে, আর প্রোফাইল থেকে দেখতে পাবেন আপনার কোন বই এখন কার কাছে, কোথায় আছে।
          </p>
          <div className="nb-row">
            <Link className="button button-primary" href="/contribute">কন্ট্রিবিউটর হোন <ArrowIcon /></Link>
            <Link className="button button-ghost" href="/books">বই খুঁজুন</Link>
          </div>
        </div>
      </div>
    </>
  );
}
