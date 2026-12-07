import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { ContributePanel } from "./ContributePanel";

export const metadata: Metadata = { title: "কন্ট্রিবিউটর হোন" };

export default function ContributePage() {
  return (
    <>
      <PageHero kicker="আপনার লাইব্রেরি, সবার জন্য" title={<>নিজের বই দিয়ে <em>কন্ট্রিবিউটর</em> হোন।</>}>
        কন্ট্রিবিউটর হলে আপনার একটি ইউজারনেম তৈরি হবে। নিজের বই আপলোড করতে পারবেন, আর প্রোফাইল থেকে দেখতে পাবেন কোন বই এখন কার কাছে, কোথায় আছে।
      </PageHero>
      <div className="nb-container nb-narrow" style={{ maxWidth: 760 }}><ContributePanel /></div>
    </>
  );
}
