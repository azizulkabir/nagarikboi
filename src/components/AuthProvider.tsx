"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { onSnapshot } from "firebase/firestore";
import { auth, firebaseReady } from "@/lib/firebase";
import { profileRef } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

interface AuthState {
  ready: boolean;
  configured: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isSuper: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  ready: false,
  configured: false,
  user: null,
  profile: null,
  isAdmin: false,
  isSuper: false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(!firebaseReady);

  useEffect(() => {
    if (!firebaseReady) return;
    let stopProfile: (() => void) | undefined;
    const stopAuth = onAuthStateChanged(auth(), (u) => {
      stopProfile?.();
      setUser(u);
      if (!u) {
        setProfile(null);
        setReady(true);
        return;
      }
      stopProfile = onSnapshot(
        profileRef(u.uid),
        { includeMetadataChanges: true },
        (snap) => {
          // Only trust what the server confirmed: an optimistic local write
          // (e.g. a rejected role change) must never flash admin screens.
          if (snap.metadata.hasPendingWrites) return;
          setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
          setReady(true);
        },
        () => setReady(true),
      );
    });
    return () => {
      stopProfile?.();
      stopAuth();
    };
  }, []);

  const role = profile?.role ?? "member";
  const value: AuthState = {
    ready,
    configured: firebaseReady,
    user,
    profile,
    isAdmin: role === "admin" || role === "superadmin",
    isSuper: role === "superadmin",
    logout: async () => {
      if (firebaseReady) await signOut(auth());
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
