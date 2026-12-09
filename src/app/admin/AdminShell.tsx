"use client";

import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/ui";
import { SuperAdminSetup } from "./SuperAdminSetup";
import { useRequestAlerts } from "@/lib/alerts";
import { bn } from "@/lib/format";

const LINKS = [
  { href: "/admin", label: "ড্যাশবোর্ড", en: "Dashboard", icon: "◎" },
  { href: "/admin/books", label: "বই ব্যবস্থাপনা", en: "Books", icon: "▤" },
  { href: "/admin/categories", label: "ক্যাটাগরি", en: "Categories", icon: "◇" },
  { href: "/admin/requests", label: "অনুরোধ ও লেনদেন", en: "Requests & transactions", icon: "⇄" },
  { href: "/admin/users", label: "ইউজার ও অ্যাডমিন", en: "Users & admins", icon: "◉" },
  { href: "/admin/settings", label: "সাইট সেটিংস", en: "Site settings", icon: "⚙", superOnly: true },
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
  const { t } = useLang();
  const alerts = useRequestAlerts();
  return (
    <div className="nb-admin">
      <aside className="nb-admin-side">
        <h4>{t("অ্যাডমিন প্যানেল", "Admin panel")}</h4>
        {LINKS.filter((l) => !l.superOnly || profile?.role === "superadmin").map((l) => {
          const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={active ? "is-active" : ""}>
              <span aria-hidden>{l.icon}</span>{t(l.label, l.en)}
              {l.href === "/admin/requests" && alerts.admin ? <span className="nb-alert">{bn(alerts.admin)}</span> : null}
            </Link>
          );
        })}
        <Link href="/">{t("ওয়েবসাইটে ফিরুন", "Back to website")}</Link>
        <div className="nb-admin-role">
          {profile?.name}<br />
          <span style={{ color: "#d9b77b" }}>{profile?.role === "superadmin" ? t("সুপার অ্যাডমিন", "Super admin") : t("অ্যাডমিন", "Admin")}</span>
        </div>
      </aside>
      <main className="nb-admin-main">{children}</main>
    </div>
  );
}
