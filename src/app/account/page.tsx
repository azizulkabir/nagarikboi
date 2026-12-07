import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { Account } from "./Account";

export const metadata: Metadata = { title: "আমার অ্যাকাউন্ট · My account" };

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="nb-container"><Spinner /></div>}>
      <Account />
    </Suspense>
  );
}
