import { useEffect, useState } from "react";
import { Bell, Building2, CalendarClock, Car, ChevronsLeft, Database, LayoutDashboard, ListChecks, LogOut, Users } from "lucide-react";
import { Brand } from "../Brand";
import { AdminContent } from "../AdminScreen";
import ClientsView from "../ClientsView";
import OverviewView from "../OverviewView";
import DashboardPage from "../pages/DashboardPage";
import CustomersPage from "../pages/CustomersPage";
import VehiclesPage from "../pages/VehiclesPage";
import RepairsPage from "../pages/RepairsPage";

const MAIN = [
  { id: "dashboard", label: "Табло", icon: LayoutDashboard, View: DashboardPage, theme: "light" },
  { id: "customers", label: "Клиенти", icon: Users, View: CustomersPage, theme: "dark" },
  { id: "vehicles", label: "Автомобили", icon: Car, View: VehiclesPage, theme: "light" },
  { id: "repairs", label: "Ремонти и напомняния", icon: CalendarClock, View: RepairsPage, theme: "navy" },
];
const LIVE = [
  { id: "live-overview", label: "Напомняния", icon: ListChecks, View: OverviewView, theme: "light", live: true },
  { id: "live-clients", label: "Клиенти и коли", icon: Database, View: ClientsView, theme: "light", live: true },
];
const ADMIN = { id: "admin", label: "Всички сервизи", icon: Building2, View: AdminContent, theme: "light", live: true };

const pageFromHash = () => window.location.hash.replace("#/", "");

export default function AppShell({ profile, onLogout }) {
  const live = profile.role === "ADMIN" ? [...LIVE, ADMIN] : LIVE;
  const pages = [...MAIN, ...live];
  const [pageId, setPageId] = useState(pageFromHash);
  const [collapsed, setCollapsed] = useState(false);
  const [notice, setNotice] = useState("");
  const page = pages.find((p) => p.id === pageId) ?? pages[0];
  const { View } = page;

  useEffect(() => {
    const onHash = () => setPageId(pageFromHash());
    let timer;
    const onTodo = (e) => {
      setNotice(`Още не е свързано: ${e.detail} (виж PLAN.md)`);
      clearTimeout(timer);
      timer = setTimeout(() => setNotice(""), 3500);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("pitstop:todo", onTodo);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("pitstop:todo", onTodo);
    };
  }, []);

  const link = (p) => (
    <a key={p.id} href={`#/${p.id}`} title={p.label} aria-current={p.id === page.id ? "page" : undefined}>
      <p.icon size={18} strokeWidth={1.5} />
      <span>{p.label}</span>
    </a>
  );

  return (
    <div className={collapsed ? "shell collapsed" : "shell"} data-theme={page.theme}>
      <aside className="side">
        <Brand subtitle />
        <nav aria-label="Основно меню">{MAIN.map(link)}</nav>
        <p className="side-label">Реални данни</p>
        <nav aria-label="Реални данни">{live.map(link)}</nav>
        <button type="button" className="side-exit" onClick={onLogout} title="Изход">
          <LogOut size={18} strokeWidth={1.5} /><span>Изход</span>
        </button>
      </aside>

      <div className="main">
        <header className="bar">
          <button type="button" className="icon" aria-label="Свий менюто" onClick={() => setCollapsed((v) => !v)}>
            <ChevronsLeft size={18} strokeWidth={1.5} />
          </button>
          <div className="bar-title">
            <small>PitStop</small>
            <strong>{profile.serviceCenterName ?? "Моят автосервиз"}</strong>
          </div>
          {!page.live && <span className="demo-flag">Демо данни</span>}
          <a className="icon bell" href="#/repairs" aria-label="Напомняния"><Bell size={18} strokeWidth={1.5} /></a>
          <span className="who">
            <span className="avatar" aria-hidden="true">{(profile.fullName ?? "P")[0]}</span>
            <span><strong>{profile.fullName ?? "Потребител"}</strong><small>{profile.email}</small></span>
          </span>
        </header>
        <main className={page.live ? "page page-live" : "page"}>
          <View onLogout={onLogout} />
        </main>
      </div>

      {notice && <p className="toast" role="status">{notice}</p>}
    </div>
  );
}
