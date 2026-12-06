import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "নাগরিক বই | Nagarik Boi — বই ভাগ করে পড়ার কমিউনিটি",
  description:
    "নাগরিক বই — পাঠক থেকে পাঠকের কাছে বই পৌঁছে দেওয়ার এক উন্মুক্ত কমিউনিটি। বই ভাগ করে পড়ুন, নতুন পাঠকের সঙ্গে পরিচিত হোন।",
  metadataBase: new URL("https://nagarikboi.com"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
