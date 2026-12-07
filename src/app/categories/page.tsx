import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { CategoryList } from "./CategoryList";

export const metadata: Metadata = { title: "ক্যাটাগরি" };

export default function CategoriesPage() {
  return (
    <>
      <PageHero kicker="বিষয় অনুযায়ী" title={<>পছন্দের <em>ক্যাটাগরি</em> বেছে নিন।</>}>
        উপন্যাস থেকে ইতিহাস, কবিতা থেকে বিজ্ঞান — প্রতিটি ক্যাটাগরিতে কতগুলো বই আছে, এক নজরে দেখুন।
      </PageHero>
      <div className="nb-container"><CategoryList /></div>
    </>
  );
}
