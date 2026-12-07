import type { Timestamp } from "firebase/firestore";

const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function bn(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
}

export function toDate(ts: Timestamp | null | undefined): Date | null {
  if (!ts) return null;
  return typeof ts.toDate === "function" ? ts.toDate() : null;
}

export function formatDate(ts: Timestamp | null | undefined): string {
  const d = toDate(ts);
  if (!d) return "—";
  return d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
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
    "auth/invalid-credential": "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।",
    "auth/user-not-found": "এই ইমেইলে কোনো অ্যাকাউন্ট নেই।",
    "auth/wrong-password": "পাসওয়ার্ড ভুল হয়েছে।",
    "auth/email-already-in-use": "এই ইমেইলে আগেই অ্যাকাউন্ট খোলা হয়েছে।",
    "auth/weak-password": "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।",
    "auth/invalid-email": "ইমেইল ঠিকানাটি সঠিক নয়।",
    "auth/too-many-requests": "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
    "auth/popup-closed-by-user": "লগইন উইন্ডো বন্ধ করা হয়েছে।",
    "permission-denied": "এই কাজের অনুমতি নেই।",
  };
  if (map[code]) return map[code];
  if (err instanceof Error && err.message) return err.message;
  return "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";
}
