"use client";

import { useLang } from "@/lib/i18n";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { SearchIcon } from "@/components/icons";
import { Notice, Spinner } from "@/components/ui";
import { listUsers, setUserRole } from "@/lib/api";
import { bn, errorMessage, formatDate, normalise } from "@/lib/format";
import type { UserProfile } from "@/lib/types";

const roleLabel = { superadmin: ["সুপার অ্যাডমিন", "Super admin"], admin: ["অ্যাডমিন", "Admin"], member: ["সদস্য", "Member"] } as const;

export default function AdminUsersPage() {
  const { isSuper, user } = useAuth();
  const [users, setUsers] = useState<UserProfile[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const { t } = useLang();

  const load = () => listUsers().then((u) => setUsers(u.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)))).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  const list = useMemo(() => {
    const w = normalise(q);
    return (users ?? []).filter((u) => {
      if (filter === "admin" && u.role === "member") return false;
      if (filter === "contributor" && !u.isContributor) return false;
      if (w && !normalise(`${u.name} ${u.email} ${u.phone} ${u.contributorUsername} ${u.area} ${u.district}`).includes(w)) return false;
      return true;
    });
  }, [users, q, filter]);

  const change = async (u: UserProfile, role: "admin" | "member") => {
    const text = role === "admin" ? t(`${u.name}-কে অ্যাডমিন বানাবেন? তিনি বই, ক্যাটাগরি ও অনুরোধ পরিচালনা করতে পারবেন।`, `Make ${u.name} an admin? They will be able to manage books, categories and requests.`) : t(`${u.name}-এর অ্যাডমিন ক্ষমতা সরিয়ে নেবেন?`, `Remove admin rights from ${u.name}?`);
    if (!window.confirm(text)) return;
    setError("");
    try { await setUserRole(u.uid, role); load(); } catch (e) { setError(errorMessage(e)); }
  };

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>{t("ইউজার ও অ্যাডমিন", "Users & admins")}</h1><span className="nb-muted">{users ? t(`${bn(users.length)} জন সদস্য`, `${users.length} members`) : t("লোড হচ্ছে…", "Loading…")}</span></div>
      </div>
      <Notice tone="info">
        {t("নতুন অ্যাডমিন বানাতে: তাঁকে আগে ওয়েবসাইটে অ্যাকাউন্ট খুলতে বলুন, তারপর এখানে খুঁজে ‘অ্যাডমিন বানান’ চাপুন।", "To add an admin: ask them to create an account on the website first, then find them here and tap ‘Make admin’.")}
        {!isSuper && t(" শুধু সুপার অ্যাডমিন অ্যাডমিন বানাতে বা সরাতে পারেন।", " Only the super admin can add or remove admins.")}
      </Notice>
      <div className="nb-row" style={{ margin: "16px 0" }}>
        <div className="nb-search" style={{ flex: "1 1 260px" }}><SearchIcon /><input className="nb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("নাম, ইমেইল, ফোন বা ইউজারনেম…", "Name, email, phone or username…")} /></div>
        <select className="nb-select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">{t("সবাই", "Everyone")}</option><option value="admin">{t("শুধু অ্যাডমিন", "Admins only")}</option><option value="contributor">{t("শুধু কন্ট্রিবিউটর", "Contributors only")}</option>
        </select>
      </div>
      {error && <div style={{ marginBottom: 14 }}><Notice tone="error">{error}</Notice></div>}
      {users === null ? <Spinner /> : (
        <div className="nb-table-wrap">
          <table className="nb-table">
            <thead><tr><th>{t("নাম", "Name")}</th><th>{t("যোগাযোগ", "Contact")}</th><th>{t("এলাকা", "Area")}</th><th>{t("ভূমিকা", "Role")}</th><th>{t("কন্ট্রিবিউটর", "Contributor")}</th><th>{t("যোগদান", "Joined")}</th><th></th></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.uid}>
                  <td><b>{u.name}</b></td>
                  <td className="nb-small">{u.email}<br />{u.phone || "—"}</td>
                  <td className="nb-small">{[u.area, u.district].filter(Boolean).join(", ") || "—"}</td>
                  <td><span className={`nb-pill ${u.role !== "member" ? "nb-pill-dark" : ""}`}>{roleLabel[u.role] ? t(roleLabel[u.role][0], roleLabel[u.role][1]) : u.role}</span></td>
                  <td>{u.isContributor ? <span className="nb-pill">@{u.contributorUsername}</span> : "—"}</td>
                  <td className="nb-small">{formatDate(u.createdAt)}</td>
                  <td>
                    {isSuper && u.uid !== user?.uid && u.role !== "superadmin" && (
                      u.role === "admin"
                        ? <button className="button button-danger button-sm" onClick={() => change(u, "member")}>{t("অ্যাডমিন সরান", "Remove admin")}</button>
                        : <button className="button button-primary button-sm" onClick={() => change(u, "admin")}>{t("অ্যাডমিন বানান", "Make admin")}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
