import type { Timestamp } from "firebase/firestore";
import { getLang, tr } from "./i18n";

const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Number in the reader's language: Bangla digits, or Latin digits in English. */
export function bn(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (getLang() === "en") return String(value);
  return String(value).replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
}

export function toDate(ts: Timestamp | null | undefined): Date | null {
  if (!ts) return null;
  return typeof ts.toDate === "function" ? ts.toDate() : null;
}

export function formatDate(ts: Timestamp | null | undefined): string {
  const d = toDate(ts);
  if (!d) return "—";
  return d.toLocaleDateString(getLang() === "en" ? "en-GB" : "bn-BD", { day: "numeric", month: "long", year: "numeric" });
}

/** Whole days from now until the timestamp (negative when it has passed). */
export function daysUntil(ts: Timestamp | null | undefined): number | null {
  const d = toDate(ts);
  if (!d) return null;
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

export function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

export function buildSearchText(parts: (string | number | null | undefined)[]): string {
  return normalise(parts.filter((p) => p !== null && p !== undefined && p !== "").join(" "));
}

export function errorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  const map: Record<string, string> = {
    "auth/invalid-credential": tr("ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।", "Wrong email or password."),
    "auth/user-not-found": tr("এই ইমেইলে কোনো অ্যাকাউন্ট নেই।", "No account uses this email."),
    "auth/wrong-password": tr("পাসওয়ার্ড ভুল হয়েছে।", "Wrong password."),
    "auth/email-already-in-use": tr("এই ইমেইলে আগেই অ্যাকাউন্ট খোলা হয়েছে।", "An account already uses this email."),
    "auth/weak-password": tr("পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।", "Password must be at least 6 characters."),
    "auth/invalid-email": tr("ইমেইল ঠিকানাটি সঠিক নয়।", "That email address is not valid."),
    "auth/too-many-requests": tr("অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।", "Too many attempts. Please try again later."),
    "auth/popup-closed-by-user": tr("লগইন উইন্ডো বন্ধ করা হয়েছে।", "The sign-in window was closed."),
    "permission-denied": tr("এই কাজের অনুমতি নেই।", "You are not allowed to do this."),
  };
  if (map[code]) return map[code];
  if (err instanceof Error && err.message) return err.message;
  return tr("কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।", "Something went wrong. Please try again.");
}

/** The library's own name is stored in Bangla; show it in the reader's language. */
export function personName(name: string | null | undefined): string {
  if (!name) return "";
  return name === "নাগরিক বই লাইব্রেরি" ? tr(name, "Nagarik Boi Library") : name;
}

const LANG_NAMES: Record<string, string> = {
  বাংলা: "Bangla", ইংরেজি: "English", আরবি: "Arabic", উর্দু: "Urdu", হিন্দি: "Hindi", অন্যান্য: "Other",
};

/** Book languages are stored in Bangla; show them in the reader's language. */
export function langName(name: string | null | undefined): string {
  if (!name) return "";
  return getLang() === "en" ? LANG_NAMES[name] ?? name : name;
}
