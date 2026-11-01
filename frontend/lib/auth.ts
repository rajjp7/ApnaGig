"use client";

import { useEffect, useState } from "react";

export type SessionRole = "worker" | "recruiter" | null;

export function getSessionRole(): SessionRole {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )apnagig_session_role=([^;]*)/);
  if (match && (match[1] === "worker" || match[1] === "recruiter")) {
    return match[1] as SessionRole;
  }
  return null;
}

export function setSession(role: "worker" | "recruiter") {
  if (typeof document === "undefined") return;
  document.cookie = `apnagig_session_role=${role}; Path=/; max-age=86400; SameSite=Lax`;
  try {
    localStorage.setItem("apnagig_user", JSON.stringify({ role, timestamp: Date.now() }));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("auth_changed"));
}

export function clearSession() {
  if (typeof document === "undefined") return;
  document.cookie = "apnagig_session_role=; Path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  try {
    localStorage.removeItem("apnagig_user");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("auth_changed"));
}

export function useAuthSession() {
  const [role, setRole] = useState<SessionRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkRole = () => {
      setRole(getSessionRole());
      setLoading(false);
    };

    checkRole();
    window.addEventListener("auth_changed", checkRole);
    window.addEventListener("vault_session_changed", checkRole);
    return () => {
      window.removeEventListener("auth_changed", checkRole);
      window.removeEventListener("vault_session_changed", checkRole);
    };
  }, []);

  return { role, isAuthenticated: role !== null, isWorker: role === "worker", isRecruiter: role === "recruiter", loading };
}

