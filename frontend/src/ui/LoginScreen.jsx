import { useState } from "react";
import api from "../api";
import banner from "../assets/banner.jpg";
import { Brand } from "./Brand";

function errorMessage(error) {
  const status = error.response?.status;
  if (status === 429) return error.response.data?.message ?? "Твърде много опити, опитайте по-късно";
  if (status === 401 || status === 400) return "Грешен имейл, потребител или парола";
  if (!error.response) return "Няма връзка със сървъра";
  return "Входът не успя, опитайте отново";
}

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await api.post("/auth/login", { email, password });
      onLogin(response.data.token);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <main className="login">
      <section className="login-side">
        <Brand />
        <form className="login-form" onSubmit={submit}>
          <h1>Вход в сервиза</h1>
          <p className="lead">Клиентите, колите и напомнянията за обслужване на едно място</p>

          <label htmlFor="login-user">Имейл или потребител</label>
          <input id="login-user" type="text" autoComplete="username" required
                 value={email} onChange={(e) => setEmail(e.target.value)} />

          <label htmlFor="login-pass">Парола</label>
          <input id="login-pass" type="password" autoComplete="current-password" required
                 value={password} onChange={(e) => setPassword(e.target.value)} />

          {error && <p className="error" role="alert">{error}</p>}

          <button className="primary" type="submit" disabled={busy}>
            {busy ? "Влизане" : "Влез"}
          </button>
        </form>
      </section>

      <aside className="login-banner">
        <img src={banner} alt="PitStop - Auto Service Reminder" />
      </aside>
    </main>
  );
}
