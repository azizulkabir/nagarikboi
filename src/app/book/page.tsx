import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { BookDetail } from "./BookDetail";

export const metadata: Metadata = { title: "বইয়ের বিস্তারিত · Book details" };

export default function BookPage() {
  return (
    <div className="nb-container">
      <Suspense fallback={<Spinner />}>
        <BookDetail />
      </Suspense>
    </div>
  );
}
