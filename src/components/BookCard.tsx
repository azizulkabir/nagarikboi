import { tr, useLang } from "@/lib/i18n";
import Link from "next/link";
import type { Book } from "@/lib/types";
import { bn } from "@/lib/format";
import { BookCover } from "./BookCover";

export function statusBadge(book: Book) {
  if (book.status === "available" && !book.pendingRequestId) return { label: tr("সংগ্রহযোগ্য", "Available"), tone: "ok" };
  if (book.pendingRequestId) return { label: tr("অনুরোধ অপেক্ষায়", "Request pending"), tone: "wait" };
  const due = book.holdUntil?.toMillis() ?? 0;
  if (due && due <= Date.now()) return { label: tr("অনুরোধ করা যাবে", "Can be requested"), tone: "ok" };
  return { label: tr("পাঠকের কাছে", "With a reader"), tone: "busy" };
}

export function BookCard({ book }: { book: Book }) {
  const { t } = useLang();
  const badge = statusBadge(book);
  return (
    <Link href={`/book?id=${book.id}`} className="nb-book-card">
      <div className="nb-book-cover">
        <BookCover title={book.title} author={book.author} url={book.coverUrl} />
        <span className={`nb-badge nb-badge-${badge.tone}`}>{badge.label}</span>
      </div>
      <div className="nb-book-body">
        <span className="nb-book-cat">{book.categoryName || t("অন্যান্য", "Other")}</span>
        <h3>{book.title}</h3>
        <p className="nb-book-author">{book.author}</p>
        <div className="nb-book-meta">
          {book.publishedYear ? <span>{t("প্রকাশ", "Published")} {bn(book.publishedYear)}</span> : <span />}
          <span className="nb-book-cta">{t("সংগ্রহ করুন", "Collect")} →</span>
        </div>
      </div>
    </Link>
  );
}
