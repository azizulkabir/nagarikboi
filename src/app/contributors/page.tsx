import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { ContributorList } from "./ContributorList";

export const metadata: Metadata = { title: "কন্ট্রিবিউটর" };

export default function ContributorsPage() {
  return (
    <>
      <PageHero kicker="যাঁদের বইয়ে সমৃদ্ধ নাগরিক বই" title={<>আমাদের <em>কন্ট্রিবিউটর।</em></>}>
        নিজের লাইব্রেরির বই কমিউনিটির সঙ্গে ভাগ করে নিচ্ছেন যাঁরা।
      </PageHero>
      <div className="nb-container"><ContributorList /></div>
    </>
  );
}
