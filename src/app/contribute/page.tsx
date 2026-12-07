import { T } from "@/lib/i18n";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { ContributePanel } from "./ContributePanel";

export const metadata: Metadata = { title: "কন্ট্রিবিউটর হোন · Contribute" };

export default function ContributePage() {
  return (
    <>
      <PageHero kicker={<T bn="আপনার লাইব্রেরি, সবার জন্য" en="Your library, for everyone" />} title={<T bn={<>নিজের বই দিয়ে <em>কন্ট্রিবিউটর</em> হোন।</>} en={<>Become a <em>contributor</em> with your own books.</>} />}>
        <T bn="কন্ট্রিবিউটর হলে আপনার একটি ইউজারনেম তৈরি হবে। নিজের বই আপলোড করতে পারবেন, আর প্রোফাইল থেকে দেখতে পাবেন কোন বই এখন কার কাছে, কোথায় আছে।" en="As a contributor you get a username. You can upload your own books and see on your profile who has each book now, and where." />
      </PageHero>
      <div className="nb-container nb-narrow" style={{ maxWidth: 760 }}><ContributePanel /></div>
    </>
  );
}
