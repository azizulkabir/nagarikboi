import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthArt, AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "অ্যাকাউন্ট খুলুন · Sign up" };

export default function RegisterPage() {
  return (
    <div className="nb-auth">
      <AuthArt />
      <div className="nb-auth-form"><Suspense><AuthForm mode="register" /></Suspense></div>
    </div>
  );
}
