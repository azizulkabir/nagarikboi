import { T } from "@/lib/i18n";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { ContributorList } from "./ContributorList";

export const metadata: Metadata = { title: "কন্ট্রিবিউটর · Contributors" };

export default function ContributorsPage() {
  return (
    <>
      <PageHero kicker={<T bn="যাঁদের বইয়ে সমৃদ্ধ নাগরিক বই" en="The people who fill Nagarik Boi" />} title={<T bn={<>আমাদের <em>কন্ট্রিবিউটর।</em></>} en={<>Our <em>contributors.</em></>} />}>
        <T bn="নিজের লাইব্রেরির বই কমিউনিটির সঙ্গে ভাগ করে নিচ্ছেন যাঁরা।" en="Readers sharing books from their own library with the community." />
      </PageHero>
      <div className="nb-container"><ContributorList /></div>
    </>
  );
}
