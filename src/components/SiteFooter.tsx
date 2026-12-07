import Link from "next/link";
import { BookMark } from "./icons";

export function SiteFooter() {
  return (
    <footer className="nb-footer">
      <div className="nb-footer-grid">
        <div className="nb-footer-about">
          <Link className="footer-brand" href="/">
            <span className="footer-mark"><BookMark /></span>
            <span><strong>নাগরিক বই</strong><small>NAGARIK BOI</small></span>
          </Link>
          <p>বই কিনে নয়, বই ভাগ করে পড়ার এক উন্মুক্ত কমিউনিটি। একটি বই — অনেক পাঠক।</p>
        </div>
        <div>
          <h4>বই</h4>
          <Link href="/books">সব বই</Link>
          <Link href="/categories">ক্যাটাগরি</Link>
          <Link href="/books?status=available">এখনই সংগ্রহযোগ্য</Link>
        </div>
        <div>
          <h4>কমিউনিটি</h4>
          <Link href="/contributors">কন্ট্রিবিউটর</Link>
          <Link href="/contribute">কন্ট্রিবিউটর হোন</Link>
          <Link href="/how-it-works">নিয়মাবলী</Link>
        </div>
        <div>
          <h4>অ্যাকাউন্ট</h4>
          <Link href="/register">অ্যাকাউন্ট খুলুন</Link>
          <Link href="/login">লগইন</Link>
          <Link href="/account">আমার বই</Link>
        </div>
      </div>
      <div className="nb-footer-bottom">
        <span>© ২০২৬ নাগরিক বই. সর্বস্বত্ব সংরক্ষিত।</span>
        <span>
          Managed by{" "}
          <a href="https://ntecway.com" target="_blank" rel="noopener noreferrer" className="nb-ntecway">Ntecway</a>
        </span>
      </div>
    </footer>
  );
}
