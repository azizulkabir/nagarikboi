import Link from "next/link";
import type { Book } from "@/lib/types";
import { bn } from "@/lib/format";
import { BookCover } from "./BookCover";

export function statusBadge(book: Book) {
  if (book.status === "available" && !book.pendingRequestId) return { label: "সংগ্রহযোগ্য", tone: "ok" };
  if (book.pendingRequestId) return { label: "অনুরোধ অপেক্ষায়", tone: "wait" };
  const due = book.holdUntil?.toMillis() ?? 0;
  if (due && due <= Date.now()) return { label: "অনুরোধ করা যাবে", tone: "ok" };
  return { label: "পাঠকের কাছে", tone: "busy" };
}

export function BookCard({ book }: { book: Book }) {
  const badge = statusBadge(book);
  return (
    <Link href={`/book?id=${book.id}`} className="nb-book-card">
      <div className="nb-book-cover">
        <BookCover title={book.title} author={book.author} url={book.coverUrl} />
        <span className={`nb-badge nb-badge-${badge.tone}`}>{badge.label}</span>
      </div>
      <div className="nb-book-body">
        <span className="nb-book-cat">{book.categoryName || "অন্যান্য"}</span>
        <h3>{book.title}</h3>
        <p className="nb-book-author">{book.author}</p>
        <div className="nb-book-meta">
          {book.publishedYear ? <span>প্রকাশ {bn(book.publishedYear)}</span> : <span />}
          <span className="nb-book-cta">সংগ্রহ করুন →</span>
        </div>
      </div>
    </Link>
  );
}
