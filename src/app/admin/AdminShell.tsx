"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/ui";
import { SuperAdminSetup } from "./SuperAdminSetup";

const LINKS = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "◎" },
  { href: "/admin/books", label: "বই ব্যবস্থাপনা", icon: "▤" },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: "◇" },
  { href: "/admin/requests", label: "অনুরোধ ও হস্তান্তর", icon: "⇄" },
  { href: "/admin/users", label: "ইউজার ও অ্যাডমিন", icon: "◉" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { ready, user, isAdmin } = useAuth();
  if (ready && user && !isAdmin) {
    return <SuperAdminSetup />;
  }
  return (
    <RequireAuth admin>
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useAuth();
  return (
    <div className="nb-admin">
      <aside className="nb-admin-side">
        <h4>অ্যাডমিন প্যানেল</h4>
        {LINKS.map((l) => {
          const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={active ? "is-active" : ""}>
              <span aria-hidden>{l.icon}</span>{l.label}
            </Link>
          );
        })}
        <Link href="/">← ওয়েবসাইটে ফিরুন</Link>
        <div className="nb-admin-role">
          {profile?.name}<br />
          <span style={{ color: "#d9b77b" }}>{profile?.role === "superadmin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"}</span>
        </div>
      </aside>
      <main className="nb-admin-main">{children}</main>
    </div>
  );
}
