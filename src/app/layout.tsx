import type { Metadata } from "next";
import { Suspense } from "react";
import { Hind_Siliguri } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { LangProvider } from "@/lib/i18n";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteFavicon } from "@/components/SiteFavicon";
import "./globals.css";
import "./ui.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "নাগরিক বই | আসুন সবাই মিলে বই পড়ি, আলো ছড়াই ঘরে ঘরে",
    template: "%s | নাগরিক বই · Nagarik Boi",
  },
  description:
    "নাগরিক বই — বিনামূল্যে বই সংগ্রহ করে পড়ুন, পড়া শেষে পরের পাঠকের হাতে তুলে দিন। ক্যাটাগরি, লেখক, বইয়ের নাম বা প্রকাশের সাল দিয়ে বই খুঁজুন।",
  metadataBase: new URL("https://nagarikboi.com"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SiteFavicon />
        <LangProvider>
        <AuthProvider>
          <Suspense fallback={<div className="nb-header nb-header-skeleton" />}>
            <SiteHeader />
          </Suspense>
          <div className="nb-main">{children}</div>
          <SiteFooter />
        </AuthProvider>
        </LangProvider>
      </body>
    </html>
  );
}
