import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUserProfile, isAdminProfile } from "../services/currentUserProfile.service";

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    void getCurrentUserProfile()
      .then((profile) => { if (active) setAllowed(isAdminProfile(profile)); })
      .catch(() => { if (active) setAllowed(false); });
    return () => { active = false; };
  }, []);
  if (allowed === null) return <p className="p-6 text-sm text-muted">Vérification du compte administrateur…</p>;
  return allowed ? children : <Navigate to="/dashboard" replace />;
}
