import { useEffect, useState } from "react";
import api from "../api";
import AppShell from "./app/AppShell";

/** След вход: зарежда профила и показва приложението. Администраторът получава и "Всички сервизи". */
export default function Dashboard({ onLogout }) {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.get("/me")
      .then((response) => { if (!cancelled) setProfile(response.data); })
      .catch((error) => {
        if (cancelled) return;
        if (error.response?.status === 401) onLogout();
        else setProfile({ role: "UNKNOWN" });
      });
    return () => { cancelled = true; };
  }, [onLogout]);

  if (profile === null) return <p className="empty">Зареждане</p>;
  return <AppShell profile={profile} onLogout={onLogout} />;
}
