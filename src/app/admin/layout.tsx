import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "./AdminShell";

export const metadata: Metadata = { title: "অ্যাডমিন প্যানেল · Admin", robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
