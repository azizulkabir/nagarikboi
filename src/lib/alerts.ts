"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { watchOpenRequests, watchRequests } from "./api";
import type { ReadRequest } from "./types";

const EVENT = "nb-seen-change";
const key = (uid: string) => `nb-seen-declined-${uid}`;

function readSeen(uid: string): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(key(uid)) || "[]")); } catch { return new Set(); }
}

/** Remembers that the requester has seen these declined requests. */
export function markDeclinedSeen(uid: string, ids: string[]) {
  if (!ids.length) return;
  const seen = readSeen(uid);
  const before = seen.size;
  ids.forEach((id) => seen.add(id));
  if (seen.size === before) return;
  try { localStorage.setItem(key(uid), JSON.stringify([...seen].slice(-300))); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function unseenDeclined(uid: string, outgoing: ReadRequest[]): ReadRequest[] {
  const seen = readSeen(uid);
  return outgoing.filter((r) => r.status === "declined" && !seen.has(r.id));
}

/** Counts of requests that need the signed-in user's attention. */
export function useRequestAlerts() {
  const { user, isAdmin } = useAuth();
  const [incoming, setIncoming] = useState<ReadRequest[]>([]);
  const [outgoing, setOutgoing] = useState<ReadRequest[]>([]);
  const [open, setOpen] = useState<ReadRequest[]>([]);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!user) return;
    const a = watchRequests("holderId", user.uid, setIncoming);
    const b = watchRequests("requesterId", user.uid, setOutgoing);
    const bump = () => setTick((n) => n + 1);
    window.addEventListener(EVENT, bump);
    return () => { a(); b(); window.removeEventListener(EVENT, bump); };
  }, [user]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    return watchOpenRequests(setOpen);
  }, [user, isAdmin]);

  if (!user) return { incoming: 0, outgoing: 0, member: 0, admin: 0, tab: "incoming" };
  const toAnswer = incoming.filter((r) => r.status === "pending" || r.status === "accepted").length;
  const myAccepted = outgoing.filter((r) => r.status === "accepted").length;
  const myDeclined = unseenDeclined(user.uid, outgoing).length;
  const library = (isAdmin ? open : []).filter((r) => r.bookOwnerType === "library").length;
  return {
    incoming: toAnswer,
    outgoing: myAccepted + myDeclined,
    member: toAnswer + myAccepted + myDeclined,
    admin: library,
    /** Account tab that most needs a look. */
    tab: toAnswer ? "incoming" : "outgoing",
  };
}
