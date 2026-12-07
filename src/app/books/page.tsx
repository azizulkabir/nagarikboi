import { T } from "@/lib/i18n";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, Spinner } from "@/components/ui";
import { Catalogue } from "./Catalogue";

export const metadata: Metadata = { title: "বইসমূহ · Books" };

export default function BooksPage() {
  return (
    <>
      <PageHero kicker={<T bn="নাগরিক বইয়ের তাক" en="The Nagarik Boi shelf" />} title={<T bn={<>সব বই, <em>এক জায়গায়।</em></>} en={<>Every book, <em>in one place.</em></>} />}>
        <T bn="ক্যাটাগরি, লেখক, বইয়ের নাম বা প্রকাশের সাল দিয়ে খুঁজুন। পছন্দের বই বিনামূল্যে সংগ্রহ করে ৯০ দিন পড়ুন।" en="Search by category, author, title or year of publication. Collect a book you like for free and read it for 90 days." />
      </PageHero>
      <div className="nb-container">
        <Suspense fallback={<Spinner />}>
          <Catalogue />
        </Suspense>
      </div>
    </>
  );
}
