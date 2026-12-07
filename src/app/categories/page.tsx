import { T } from "@/lib/i18n";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { CategoryList } from "./CategoryList";

export const metadata: Metadata = { title: "ক্যাটাগরি · Categories" };

export default function CategoriesPage() {
  return (
    <>
      <PageHero kicker={<T bn="বিষয় অনুযায়ী" en="By subject" />} title={<T bn={<>পছন্দের <em>ক্যাটাগরি</em> বেছে নিন।</>} en={<>Pick a <em>category</em> you love.</>} />}>
        <T bn="উপন্যাস থেকে ইতিহাস, কবিতা থেকে বিজ্ঞান — প্রতিটি ক্যাটাগরিতে কতগুলো বই আছে, এক নজরে দেখুন।" en="From novels to history, poetry to science — see at a glance how many books each category has." />
      </PageHero>
      <div className="nb-container"><CategoryList /></div>
    </>
  );
}
