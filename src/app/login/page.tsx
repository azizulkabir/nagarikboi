import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthArt, AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "লগইন · Log in" };

export default function LoginPage() {
  return (
    <div className="nb-auth">
      <AuthArt />
      <div className="nb-auth-form"><Suspense><AuthForm mode="login" /></Suspense></div>
    </div>
  );
}
