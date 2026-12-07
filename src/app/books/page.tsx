import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, Spinner } from "@/components/ui";
import { Catalogue } from "./Catalogue";

export const metadata: Metadata = { title: "বইসমূহ" };

export default function BooksPage() {
  return (
    <>
      <PageHero kicker="নাগরিক বইয়ের তাক" title={<>সব বই, <em>এক জায়গায়।</em></>}>
        ক্যাটাগরি, লেখক, বইয়ের নাম বা প্রকাশের সাল দিয়ে খুঁজুন। পছন্দের বই বিনামূল্যে সংগ্রহ করে ৯০ দিন পড়ুন।
      </PageHero>
      <div className="nb-container">
        <Suspense fallback={<Spinner />}>
          <Catalogue />
        </Suspense>
      </div>
    </>
  );
}
