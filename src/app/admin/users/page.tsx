"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { SearchIcon } from "@/components/icons";
import { Notice, Spinner } from "@/components/ui";
import { listUsers, setUserRole } from "@/lib/api";
import { bn, errorMessage, formatDate, normalise } from "@/lib/format";
import type { UserProfile } from "@/lib/types";

const roleLabel = { superadmin: "সুপার অ্যাডমিন", admin: "অ্যাডমিন", member: "সদস্য" } as const;

export default function AdminUsersPage() {
  const { isSuper, user } = useAuth();
  const [users, setUsers] = useState<UserProfile[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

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
    const text = role === "admin" ? `${u.name}-কে অ্যাডমিন বানাবেন? তিনি বই, ক্যাটাগরি ও অনুরোধ পরিচালনা করতে পারবেন।` : `${u.name}-এর অ্যাডমিন ক্ষমতা সরিয়ে নেবেন?`;
    if (!window.confirm(text)) return;
    setError("");
    try { await setUserRole(u.uid, role); load(); } catch (e) { setError(errorMessage(e)); }
  };

  return (
    <>
      <div className="nb-admin-head">
        <div><h1>ইউজার ও অ্যাডমিন</h1><span className="nb-muted">{users ? `${bn(users.length)} জন সদস্য` : "লোড হচ্ছে…"}</span></div>
      </div>
      <Notice tone="info">
        নতুন অ্যাডমিন বানাতে: তাঁকে আগে ওয়েবসাইটে অ্যাকাউন্ট খুলতে বলুন, তারপর এখানে খুঁজে ‘অ্যাডমিন বানান’ চাপুন।
        {!isSuper && " শুধু সুপার অ্যাডমিন অ্যাডমিন বানাতে বা সরাতে পারেন।"}
      </Notice>
      <div className="nb-row" style={{ margin: "16px 0" }}>
        <div className="nb-search" style={{ flex: "1 1 260px" }}><SearchIcon /><input className="nb-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম, ইমেইল, ফোন বা ইউজারনেম…" /></div>
        <select className="nb-select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">সবাই</option><option value="admin">শুধু অ্যাডমিন</option><option value="contributor">শুধু কন্ট্রিবিউটর</option>
        </select>
      </div>
      {error && <div style={{ marginBottom: 14 }}><Notice tone="error">{error}</Notice></div>}
      {users === null ? <Spinner /> : (
        <div className="nb-table-wrap">
          <table className="nb-table">
            <thead><tr><th>নাম</th><th>যোগাযোগ</th><th>এলাকা</th><th>ভূমিকা</th><th>কন্ট্রিবিউটর</th><th>যোগদান</th><th></th></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.uid}>
                  <td><b>{u.name}</b></td>
                  <td className="nb-small">{u.email}<br />{u.phone || "—"}</td>
                  <td className="nb-small">{[u.area, u.district].filter(Boolean).join(", ") || "—"}</td>
                  <td><span className={`nb-pill ${u.role !== "member" ? "nb-pill-dark" : ""}`}>{roleLabel[u.role] ?? u.role}</span></td>
                  <td>{u.isContributor ? <span className="nb-pill">@{u.contributorUsername}</span> : "—"}</td>
                  <td className="nb-small">{formatDate(u.createdAt)}</td>
                  <td>
                    {isSuper && u.uid !== user?.uid && u.role !== "superadmin" && (
                      u.role === "admin"
                        ? <button className="button button-danger button-sm" onClick={() => change(u, "member")}>অ্যাডমিন সরান</button>
                        : <button className="button button-primary button-sm" onClick={() => change(u, "admin")}>অ্যাডমিন বানান</button>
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
