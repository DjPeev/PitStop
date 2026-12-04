import { useCallback, useEffect, useState } from "react";
import api from "../api";

/** Зарежда един адрес от API-то. 401 = излизане, 403 = няма достъп. */
export function useResource(url, onLogout) {
  const [result, setResult] = useState({ url: null, status: "loading", data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api.get(url)
      .then((response) => { if (!cancelled) setResult({ url, status: "ready", data: response.data }); })
      .catch((error) => {
        if (cancelled) return;
        const code = error.response?.status;
        if (code === 401) onLogout();
        else setResult({ url, status: code === 403 ? "forbidden" : "error", data: null });
      });
    return () => { cancelled = true; };
  }, [url, attempt, onLogout]);

  const retry = () => {
    setResult({ url: null, status: "loading", data: null });
    setAttempt((n) => n + 1);
  };

  // докато новият адрес се зарежда, не показваме данните от предишния
  const current = result.url === url ? result : { status: "loading", data: null };
  // презарежда на заден план, без да скрива вече показаните данни
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...current, retry, reload };
}
