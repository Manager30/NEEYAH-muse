"use client";

import { useEffect } from "react";
import { signOut, useSession } from "next-auth/react";

const IDLE_LIMIT_MS = {
  admin: 20 * 60 * 1000, // 20 minutes
  customer: 2 * 60 * 60 * 1000, // 2 hours
};
const STORAGE_KEY = "nm_last_activity";
const ACTIVITY_EVENTS = ["mousemove", "keydown", "click", "scroll", "touchstart"] as const;

function readLastActivity() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? Number(stored) || Date.now() : Date.now();
  } catch {
    return Date.now();
  }
}

function writeLastActivity() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    /* storage unavailable, ignore */
  }
}

function clearLastActivity() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
  }
}

export default function IdleLogout() {
  const { data: session, status } = useSession();
  const hasUser = Boolean(session?.user);
  const signedIn = status === "authenticated" && hasUser;
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  useEffect(() => {
    if (status === "unauthenticated") clearLastActivity();
  }, [status]);

  useEffect(() => {
    if (status === "authenticated" && !hasUser) {
      clearLastActivity();
      signOut({ callbackUrl: "/auth/signin" });
    }
  }, [status, hasUser]);

  useEffect(() => {
    if (!signedIn) return;
    const limit = isAdmin ? IDLE_LIMIT_MS.admin : IDLE_LIMIT_MS.customer;

    const check = () => {
      if (Date.now() - readLastActivity() > limit) {
        clearLastActivity();
        signOut({ callbackUrl: isAdmin ? "/auth/signin" : "/" });
      }
    };

   
    check();
    try {
      if (!localStorage.getItem(STORAGE_KEY)) writeLastActivity();
    } catch {
      /* ignore */
    }

    let lastWrite = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite > 5000) {
        lastWrite = now;
        writeLastActivity();
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };

    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(check, 30_000);

    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, onActivity));
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [signedIn, isAdmin]);

  return null;
}