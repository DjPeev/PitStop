import React, { useState, useEffect, useMemo } from "react";
import {
  Wrench, Users, Car, Bell, Plus, Check, Clock, AlertTriangle,
  Calendar, Phone, Mail, MessageCircle, X, ChevronRight, RotateCcw,
  CalendarClock, CheckCircle2, ArrowRight
} from "lucide-react";
import api from "./api";

/* ---------------------------------------------------------------
   PitStop — демо на бекенд логиката (в паметта, без реален сървър)
   ---------------------------------------------------------------
   Симулира точно: автоматична пресметка на next_service_date/km,
   ежедневен "cron" (бутон "Следващ ден"), ескалация до FOLLOW_UP,
   и разлика между "отговорили" (кликнали линк) и "върнали се"
   (реално заведено посещение).
------------------------------------------------------------------ */

const TOKENS = {
  bg: "#EEF0F0",
  surface: "#FFFFFF",
  ink: "#20262B",
  inkSoft: "#5B6470",
  border: "#DDE1E3",
  accent: "#F2A900",
  accentInk: "#3A2B00",
  success: "#2F9E6E",
  successSoft: "#E6F4EE",
  danger: "#D6455A",
  dangerSoft: "#FBE8EB",
  info: "#3A7CA5",
  infoSoft: "#E7F1F7",
};

const FONT_DISPLAY = "'Oswald', sans-serif";
const FONT_BODY = "'Inter', sans-serif";

/* ---------------- helpers ---------------- */

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
function fmt(d) {
  return d.toLocaleDateString("bg-BG", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function sameOrBefore(a, b) {
  return a.setHours(0, 0, 0, 0) <= new Date(b).setHours(0, 0, 0, 0);
}
function daysBetween(a, b) {
  return Math.round((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / 86400000);
}
function computeNextService(visit, vehicle, serviceType) {
  // ръчен вход - винаги приоритет
  if (visit.manualNextDate) return { date: visit.manualNextDate, mileage: visit.manualNextMileage || null };
  if (!serviceType) return { date: null, mileage: null };

  const visitDate = visit.date;
  const dateFromMonths = serviceType.intervalMonths ? addMonths(visitDate, serviceType.intervalMonths) : null;

  let dateFromKm = null;
  let mileageTarget = null;
  if (serviceType.intervalKm && visit.mileage) {
    mileageTarget = visit.mileage + serviceType.intervalKm;
    const yearly = vehicle.estimatedYearlyMileage || 15000;
    const dailyRate = yearly / 365;
    const daysNeeded = Math.round(serviceType.intervalKm / dailyRate);
    dateFromKm = addDays(visitDate, daysNeeded);
  }

  let finalDate;
  if (dateFromMonths && dateFromKm) finalDate = dateFromMonths < dateFromKm ? dateFromMonths : dateFromKm;
  else finalDate = dateFromMonths || dateFromKm;

  return { date: finalDate, mileage: mileageTarget };
}

let idCounter = 1000;
const nextId = () => idCounter++;

/* ---------------- seed demo data ---------------- */

const SEED_SERVICE_TYPES = [
  { id: 1, name: "Смяна на масло и филтри", intervalMonths: 6, intervalKm: 10000 },
  { id: 2, name: "Годишен технически преглед", intervalMonths: 12, intervalKm: null },
  { id: 3, name: "Сезонна смяна на гуми", intervalMonths: 6, intervalKm: null },
  { id: 4, name: "Проверка на спирачна система", intervalMonths: null, intervalKm: 20000 },
];

const SEED_CLIENTS = [
  { id: 1, name: "Иван Петров", phone: "0888 123 456", email: "ivan.petrov@example.com", preferredChannel: "EMAIL" },
  { id: 2, name: "Мария Георгиева", phone: "0899 234 567", email: "maria.g@example.com", preferredChannel: "SMS" },
  { id: 3, name: "Стоян Николов", phone: "0877 345 678", email: "stoyan.n@example.com", preferredChannel: "VIBER" },
  { id: 4, name: "Елена Димитрова", phone: "0898 456 789", email: "elena.d@example.com", preferredChannel: null },
];

const SEED_VEHICLES = [
  { id: 1, clientId: 1, plate: "А 1234 КН", make: "VW", model: "Golf", currentMileage: 118400, estimatedYearlyMileage: 14000 },
  { id: 2, clientId: 2, plate: "А 5521 РВ", make: "Toyota", model: "Corolla", currentMileage: 62300, estimatedYearlyMileage: 18000 },
  { id: 3, clientId: 3, plate: "СВ 9081 КТ", make: "Opel", model: "Astra", currentMileage: 201900, estimatedYearlyMileage: 22000 },
  { id: 4, clientId: 4, plate: "А 3390 ММ", make: "Škoda", model: "Octavia", currentMileage: 44100, estimatedYearlyMileage: 12000 },
];

function buildSeedState() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const visits = [
    { id: nextId(), vehicleId: 1, date: addDays(today, -70), description: "Смяна на масло, филтри, проверка накладки", mileage: 116200, serviceTypeId: 1 },
    { id: nextId(), vehicleId: 2, date: addDays(today, -200), description: "Годишен технически преглед", mileage: 58000, serviceTypeId: 2 },
    { id: nextId(), vehicleId: 3, date: addDays(today, -240), description: "Смяна на масло и филтри", mileage: 196000, serviceTypeId: 1 },
    { id: nextId(), vehicleId: 4, date: addDays(today, -10), description: "Сезонна смяна на гуми", mileage: 44100, serviceTypeId: 3 },
  ];

  const vehiclesById = Object.fromEntries(SEED_VEHICLES.map((v) => [v.id, v]));
  const typesById = Object.fromEntries(SEED_SERVICE_TYPES.map((t) => [t.id, t]));

  const reminders = visits.map((visit) => {
    const vehicle = vehiclesById[visit.vehicleId];
    const type = typesById[visit.serviceTypeId];
    const { date, mileage } = computeNextService(visit, vehicle, type);
    visit.nextServiceDate = date;
    visit.nextServiceMileage = mileage;
    return {
      id: nextId(),
      vehicleId: visit.vehicleId,
      dueDate: date,
      status: "PENDING",
      type: "STANDARD",
      sentChannel: null,
      respondedAt: null,
      resultedInVisit: false,
      parentId: null,
    };
  });

  return { today, visits, reminders };
}

/* ---------------- small UI bits ---------------- */

function PlateBadge({ plate }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        border: `2px solid ${TOKENS.ink}`,
        borderRadius: 3,
        overflow: "hidden",
        background: "#fff",
        fontFamily: FONT_DISPLAY,
      }}
    >
      <span style={{ background: "#1857A4", color: "#fff", fontSize: 8, fontWeight: 700, padding: "2px 3px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
        <span>BG</span>
      </span>
      <span style={{ padding: "2px 8px", fontSize: 14, letterSpacing: 1.5, fontWeight: 600, color: TOKENS.ink }}>
        {plate}
      </span>
    </span>
  );
}

function StatCard({ label, value, tone = "ink", icon: Icon }) {
  const colors = {
    ink: { fg: TOKENS.ink, bg: TOKENS.surface },
    accent: { fg: TOKENS.accentInk, bg: "#FFF6E0" },
    success: { fg: TOKENS.success, bg: TOKENS.successSoft },
    danger: { fg: TOKENS.danger, bg: TOKENS.dangerSoft },
    info: { fg: TOKENS.info, bg: TOKENS.infoSoft },
  }[tone];
  return (
    <div style={{ background: colors.bg, border: `1px solid ${TOKENS.border}`, borderRadius: 8, padding: "16px 18px", flex: 1, minWidth: 140 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12.5, color: TOKENS.inkSoft, fontWeight: 500 }}>{label}</span>
        {Icon && <Icon size={16} color={colors.fg} strokeWidth={2} />}
      </div>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 600, color: colors.fg, marginTop: 4, lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    PENDING: { label: "Предстои", bg: TOKENS.infoSoft, fg: TOKENS.info },
    SENT: { label: "Изпратено", bg: "#FFF6E0", fg: TOKENS.accentInk },
    OVERDUE: { label: "Просрочено", bg: TOKENS.dangerSoft, fg: TOKENS.danger },
    RESPONDED: { label: "Отговорил", bg: TOKENS.successSoft, fg: TOKENS.success },
  };
  const s = map[status] || map.PENDING;
  return (
    <span style={{ background: s.bg, color: s.fg, fontSize: 12, fontWeight: 600, padding: "3px 9px", borderRadius: 20 }}>
      {s.label}
    </span>
  );
}

function ChannelIcon({ channel }) {
  if (channel === "SMS") return <MessageCircle size={13} />;
  if (channel === "VIBER") return <Phone size={13} />;
  return <Mail size={13} />;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(32,38,43,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }} onClick={onClose}>
      <div
        style={{ background: "#fff", borderRadius: 10, width: 440, maxWidth: "100%", maxHeight: "88vh", overflowY: "auto", boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${TOKENS.border}` }}>
          <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: TOKENS.ink, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: TOKENS.inkSoft }}>
            <X size={20} />
          </button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: TOKENS.inkSoft, marginBottom: 5 }}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 11px",
  borderRadius: 6,
  border: `1px solid ${TOKENS.border}`,
  fontSize: 14,
  fontFamily: FONT_BODY,
  color: TOKENS.ink,
  outline: "none",
};

function Button({ children, onClick, variant = "primary", icon: Icon, type = "button", small }) {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
    border: "none",
    borderRadius: 6,
    fontWeight: 600,
    fontSize: small ? 12.5 : 13.5,
    padding: small ? "6px 10px" : "9px 15px",
    cursor: "pointer",
    fontFamily: FONT_BODY,
  };
  const variants = {
    primary: { background: TOKENS.ink, color: "#fff" },
    accent: { background: TOKENS.accent, color: TOKENS.accentInk },
    ghost: { background: "transparent", color: TOKENS.ink, border: `1px solid ${TOKENS.border}` },
    success: { background: TOKENS.success, color: "#fff" },
    danger: { background: "transparent", color: TOKENS.danger, border: `1px solid ${TOKENS.dangerSoft}` },
  };
  return (
    <button type={type} onClick={onClick} style={{ ...base, ...variants[variant] }}>
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

/* ---------------- main app ---------------- */

export default function App() {
  
  const seed = useMemo(buildSeedState, []);
  const [today, setToday] = useState(seed.today);
  const [token, setToken] = useState(localStorage.getItem("jwt_token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState(SEED_VEHICLES);
  const [serviceTypes] = useState(SEED_SERVICE_TYPES);
  const [visits, setVisits] = useState(seed.visits);
  const [reminders, setReminders] = useState(seed.reminders);
  const [log, setLog] = useState([]);
  const [tab, setTab] = useState("dashboard");

  const [showClientModal, setShowClientModal] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(null); // vehicleId

  const pushLog = (msg) => setLog((l) => [{ id: nextId(), msg, at: new Date(today) }, ...l].slice(0, 8));

  const clientsById = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c])), [clients]);
  const vehiclesById = useMemo(() => Object.fromEntries(vehicles.map((v) => [v.id, v])), [vehicles]);
  const typesById = useMemo(() => Object.fromEntries(serviceTypes.map((t) => [t.id, t])), [serviceTypes]);

  /* ---- reminder engine: точно логиката от ReminderService ---- */
// Извличане на клиенти само ако имаме валиден токен
// Извличане на клиенти само ако имаме валиден токен
  useEffect(() => {
    if (token) {
      api.get("/clients")
        .then((response) => {
          setClients(response.data);
        })
        .catch((error) => {
          console.error("Грешка при зареждане на клиенти:", error);
          if (error.response && error.response.status === 403) {
            handleLogout(); // Ако токенът е изтекъл или невалиден
          }
        });
    }
  }, [token]);

  // Функция за вход в системата
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/auth/login", { email, password });
      const jwt = response.data.token; // Взимаме токена от AuthResponse в бекенда
      localStorage.setItem("jwt_token", jwt);
      setToken(jwt);
    } catch (error) {
      alert("Грешно потребителско име или парола!");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("jwt_token");
    setToken(null);
  };

  // АКО ПОТРЕБИТЕЛЯТ НЕ Е ВЛЕЗНАЛ - ПОКАЗВАМЕ САМО ЛОГИН ФОРМА
  if (!token) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#EEF0F0" }}>
        <form onSubmit={handleLogin} style={{ background: "#fff", padding: 30, borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", width: 320 }}>
          <h2 style={{ marginBottom: 20, fontFamily: "sans-serif" }}>Вход в PitStop</h2>
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: "block", fontSize: 12, marginBottom: 5, fontWeight: "bold" }}>Е-МАЙЛ име:</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              style={{ width: "100%", padding: 8, boxSizing: "border-box", borderRadius: 4, border: "1px solid #ccc" }} 
              required 
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 12, marginBottom: 5, fontWeight: "bold" }}>Парола:</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              style={{ width: "100%", padding: 8, boxSizing: "border-box", borderRadius: 4, border: "1px solid #ccc" }} 
              required 
            />
          </div>
          <button type="submit" style={{ width: "100%", padding: 10, background: "#20262B", color: "#fff", border: "none", borderRadius: 4, fontWeight: "bold", cursor: "pointer" }}>
            Влез
          </button>
        </form>
      </div>
    );
  }

  // АКО Е ВЛЕЗНАЛ - ТУК ПРОДЪЛЖАВА ТВОЯТ ОСНОВЕН ИНТЕРФЕЙС
  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1>Добре дошъл в PitStop!</h1>
        <button onClick={handleLogout} style={{ padding: "8:px 15px", background: "#D6455A", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
          Изход
        </button>
      </div>
      <p>Успешно свързан с бекенда! Заредени клиенти: {clients.length}</p>
    </div>
  );

  function runSchedulerFor(dateRef, remindersList) {
    const reminderDaysBefore = 7;
    let list = remindersList.map((r) => ({ ...r }));
    const events = [];

    // 1) изпращане на дължимите
    list = list.map((r) => {
      if (r.status !== "PENDING") return r;
      const days = daysBetween(dateRef, r.dueDate);
      if (days === 0 || days === reminderDaysBefore) {
        const vehicle = vehiclesById[r.vehicleId];
        const client = clientsById[vehicle.clientId];
        const channel = client.preferredChannel || "EMAIL";
        events.push(`Изпратено напомняне до ${client.name} през ${channel}`);
        return { ...r, status: "SENT", sentChannel: channel, sentAt: new Date(dateRef) };
      }
      return r;
    });

    // 2) просрочени + ескалация
    const newFollowUps = [];
    list = list.map((r) => {
      if (r.status === "SENT" && new Date(r.dueDate) < dateRef && !r.respondedAt) {
        const alreadyEscalated = list.some((x) => x.parentId === r.id);
        if (r.type === "STANDARD" && !alreadyEscalated) {
          const vehicle = vehiclesById[r.vehicleId];
          const client = clientsById[vehicle.clientId];
          newFollowUps.push({
            id: nextId(),
            vehicleId: r.vehicleId,
            dueDate: new Date(dateRef),
            status: "PENDING",
            type: "FOLLOW_UP",
            sentChannel: null,
            respondedAt: null,
            resultedInVisit: false,
            parentId: r.id,
          });
          events.push(`Просрочено → създадено FOLLOW_UP напомняне за ${client.name}`);
        }
        return { ...r, status: "OVERDUE" };
      }
      return r;
    });

    return { list: [...list, ...newFollowUps], events };
  }

  function advanceDay() {
    const newDate = addDays(today, 1);
    const { list, events } = runSchedulerFor(newDate, reminders);
    setReminders(list);
    setToday(newDate);
    if (events.length) events.forEach(pushLog);
    else pushLog("Проверка направена — няма дължими действия днес");
  }

  function respondToReminder(id) {
    setReminders((rs) => rs.map((r) => (r.id === id ? { ...r, respondedAt: new Date(today) } : r)));
    pushLog("Клиент кликна 'Запази час' — маркиран като отговорил");
  }

  function resetDemo() {
    const fresh = buildSeedState();
    setToday(fresh.today);
    setVisits(fresh.visits);
    setReminders(fresh.reminders);
    setClients(SEED_CLIENTS);
    setVehicles(SEED_VEHICLES);
    setLog([]);
  }

  function addClient(data) {
    const client = { id: nextId(), ...data };
    setClients((c) => [...c, client]);
    setShowClientModal(false);
    pushLog(`Добавен клиент: ${client.name}`);
  }

  function addVehicle(data) {
    const vehicle = { id: nextId(), estimatedYearlyMileage: 15000, ...data };
    setVehicles((v) => [...v, vehicle]);
    setShowVehicleModal(false);
    pushLog(`Добавен автомобил: ${vehicle.plate}`);
  }

  function logVisit(vehicleId, data) {
    const vehicle = vehiclesById[vehicleId];
    const type = data.serviceTypeId ? typesById[data.serviceTypeId] : null;
    const visitDraft = { date: data.date, mileage: data.mileage, manualNextDate: data.manualNextDate, manualNextMileage: data.manualNextMileage };
    const { date: nextDate, mileage: nextMileage } = computeNextService(visitDraft, vehicle, type);

    const visit = {
      id: nextId(),
      vehicleId,
      date: data.date,
      description: data.description,
      mileage: data.mileage,
      serviceTypeId: data.serviceTypeId || null,
      nextServiceDate: nextDate,
      nextServiceMileage: nextMileage,
    };
    setVisits((v) => [visit, ...v]);

    // маркирай съществуващи SENT напомняния за тази кола като "довели до връщане"
    let triggered = false;
    setReminders((rs) =>
      rs.map((r) => {
        if (r.vehicleId === vehicleId && r.status === "SENT" && !r.resultedInVisit) {
          triggered = true;
          return { ...r, resultedInVisit: true };
        }
        return r;
      })
    );

    // обнови пробег
    setVehicles((vs) => vs.map((v) => (v.id === vehicleId && (!v.currentMileage || data.mileage > v.currentMileage) ? { ...v, currentMileage: data.mileage } : v)));

    // ново напомняне ако има изчислена дата
    if (nextDate) {
      setReminders((rs) => [
        ...rs,
        { id: nextId(), vehicleId, dueDate: nextDate, status: "PENDING", type: "STANDARD", sentChannel: null, respondedAt: null, resultedInVisit: false, parentId: null },
      ]);
    }

    setShowVisitModal(null);
    pushLog(`Заведено посещение за ${vehicle.plate}${triggered ? " — клиентът се върна по напомняне ✓" : ""}`);
  }

  /* ---- derived dashboard data ---- */

  const dashboard = useMemo(() => {
    const pending = reminders.filter((r) => r.status === "PENDING");
    const todayList = pending.filter((r) => daysBetween(today, r.dueDate) === 0);
    const upcoming = pending.filter((r) => {
      const d = daysBetween(today, r.dueDate);
      return d > 0 && d <= 7;
    });
    const overdue = reminders.filter((r) => r.status === "OVERDUE");
    const sent = reminders.filter((r) => r.status === "SENT" || r.status === "OVERDUE");
    const responded = sent.filter((r) => r.respondedAt);
    const returned = sent.filter((r) => r.resultedInVisit);
    return { todayList, upcoming, overdue, sentCount: sent.length, respondedCount: responded.length, returnedCount: returned.length };
  }, [reminders, today]);

  

  const reminderRow = (r) => {
    const vehicle = vehiclesById[r.vehicleId];
    const client = clientsById[vehicle.clientId];
    return (
      <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", borderBottom: `1px solid ${TOKENS.border}` }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: TOKENS.ink }}>{client.name}</div>
          <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
            <PlateBadge plate={vehicle.plate} />
            <span>{vehicle.make} {vehicle.model}</span>
          </div>
        </div>
        <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, width: 90 }}>{fmt(new Date(r.dueDate))}</div>
        {r.type === "FOLLOW_UP" && (
          <span style={{ fontSize: 11, background: TOKENS.dangerSoft, color: TOKENS.danger, padding: "2px 7px", borderRadius: 20, fontWeight: 600 }}>2-ро напомняне</span>
        )}
        <StatusPill status={r.respondedAt ? "RESPONDED" : r.status} />
        {r.sentChannel && (
          <span style={{ color: TOKENS.inkSoft, display: "flex", alignItems: "center", gap: 3 }}>
            <ChannelIcon channel={r.sentChannel} />
          </span>
        )}
        <div style={{ display: "flex", gap: 6 }}>
          {(r.status === "SENT" || r.status === "OVERDUE") && !r.respondedAt && (
            <Button small variant="ghost" icon={Check} onClick={() => respondToReminder(r.id)}>Отговорил</Button>
          )}
          {(r.status === "SENT" || r.status === "OVERDUE") && (
            <Button small variant="accent" icon={Wrench} onClick={() => setShowVisitModal(r.vehicleId)}>Посещение</Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ fontFamily: FONT_BODY, background: TOKENS.bg, minHeight: "100vh", color: TOKENS.ink, display: "flex" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid ${TOKENS.accent}; outline-offset: 1px; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width: 216, background: TOKENS.ink, color: "#fff", padding: "22px 16px", flexShrink: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 30 }}>
          <div style={{ width: 30, height: 30, background: TOKENS.accent, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Wrench size={16} color={TOKENS.accentInk} strokeWidth={2.5} />
          </div>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, letterSpacing: 0.3 }}>PitStop</span>
        </div>

        {[
          { id: "dashboard", label: "Табло", icon: Bell },
          { id: "clients", label: "Клиенти", icon: Users },
          { id: "vehicles", label: "Автомобили", icon: Car },
          { id: "reminders", label: "Напомняния", icon: CalendarClock },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 7, marginBottom: 4,
              background: tab === item.id ? "rgba(242,169,0,0.14)" : "transparent",
              color: tab === item.id ? TOKENS.accent : "rgba(255,255,255,0.75)",
              border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, textAlign: "left", fontFamily: FONT_BODY,
            }}
          >
            <item.icon size={17} />
            {item.label}
          </button>
        ))}

        <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
          <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.5)", marginBottom: 8, lineHeight: 1.5 }}>
            Демо симулация — датите се движат ръчно, за да видиш автоматиката в действие.
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
            <Calendar size={14} color={TOKENS.accent} />
            {fmt(today)}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <Button small variant="accent" icon={ArrowRight} onClick={advanceDay}>Следващ ден</Button>
            <Button small variant="ghost" icon={RotateCcw} onClick={resetDemo} />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: "26px 32px", maxWidth: 980 }}>
        {tab === "dashboard" && (
          <>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, margin: "0 0 4px" }}>Днешното табло</h1>
            <p style={{ color: TOKENS.inkSoft, fontSize: 14, margin: "0 0 20px" }}>Симулиран ден: {fmt(today)}. Кликни "Следващ ден", за да видиш как се задействат напомнянията.</p>

            <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
              <StatCard label="Днес" value={dashboard.todayList.length} tone="info" icon={Bell} />
              <StatCard label="Предстоящи (7 дни)" value={dashboard.upcoming.length} tone="ink" icon={Clock} />
              <StatCard label="Просрочени" value={dashboard.overdue.length} tone="danger" icon={AlertTriangle} />
              <StatCard label="Отговорили" value={dashboard.respondedCount} tone="accent" icon={CheckCircle2} />
              <StatCard label="Върнали се" value={dashboard.returnedCount} tone="success" icon={Check} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: TOKENS.surface, border: `1px solid ${TOKENS.border}`, borderRadius: 8, padding: 16 }}>
                <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 15, margin: "0 0 8px", fontWeight: 600 }}>Днес + просрочени</h3>
                {[...dashboard.todayList, ...dashboard.overdue].length === 0 && <EmptyRow text="Няма напомняния за днес" />}
                {[...dashboard.todayList, ...dashboard.overdue].map(reminderRow)}
              </div>
              <div style={{ background: TOKENS.surface, border: `1px solid ${TOKENS.border}`, borderRadius: 8, padding: 16 }}>
                <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 15, margin: "0 0 8px", fontWeight: 600 }}>Предстоящи (7 дни)</h3>
                {dashboard.upcoming.length === 0 && <EmptyRow text="Няма предстоящи напомняния" />}
                {dashboard.upcoming.map(reminderRow)}
              </div>
            </div>

            <div style={{ marginTop: 20, background: TOKENS.surface, border: `1px solid ${TOKENS.border}`, borderRadius: 8, padding: 16 }}>
              <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 15, margin: "0 0 8px", fontWeight: 600 }}>Дневник на системата</h3>
              {log.length === 0 && <EmptyRow text="Все още няма събития — натисни 'Следващ ден'" />}
              {log.map((l) => (
                <div key={l.id} style={{ fontSize: 13, color: TOKENS.inkSoft, padding: "5px 0", borderBottom: `1px solid ${TOKENS.border}` }}>
                  <span style={{ color: TOKENS.ink, fontWeight: 600 }}>{fmt(l.at)}</span> — {l.msg}
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "clients" && (
          <>
            <HeaderRow title="Клиенти" onAdd={() => setShowClientModal(true)} addLabel="Нов клиент" />
            <Table
              headers={["Име", "Телефон", "Email", "Канал", "Коли"]}
              rows={clients.map((c) => [
                c.name,
                c.phone,
                c.email,
                <span style={{ display: "flex", alignItems: "center", gap: 5, color: TOKENS.inkSoft }}><ChannelIcon channel={c.preferredChannel || "EMAIL"} />{c.preferredChannel || "автоматично"}</span>,
                vehicles.filter((v) => v.clientId === c.id).length,
              ])}
            />
          </>
        )}

        {tab === "vehicles" && (
          <>
            <HeaderRow title="Автомобили" onAdd={() => setShowVehicleModal(true)} addLabel="Нов автомобил" />
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {vehicles.map((v) => {
                const client = clientsById[v.clientId];
                const vVisits = visits.filter((vi) => vi.vehicleId === v.id).sort((a, b) => b.date - a.date);
                return (
                  <div key={v.id} style={{ background: TOKENS.surface, border: `1px solid ${TOKENS.border}`, borderRadius: 8, padding: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <PlateBadge plate={v.plate} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 15 }}>{v.make} {v.model}</div>
                          <div style={{ fontSize: 12.5, color: TOKENS.inkSoft }}>{client.name} · {v.currentMileage?.toLocaleString("bg-BG")} km</div>
                        </div>
                      </div>
                      <Button small variant="accent" icon={Plus} onClick={() => setShowVisitModal(v.id)}>Ново посещение</Button>
                    </div>
                    {vVisits.length > 0 && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${TOKENS.border}` }}>
                        {vVisits.map((visit) => (
                          <div key={visit.id} style={{ fontSize: 13, color: TOKENS.inkSoft, padding: "4px 0", display: "flex", gap: 10 }}>
                            <span style={{ width: 85, color: TOKENS.ink, fontWeight: 600 }}>{fmt(visit.date)}</span>
                            <span style={{ flex: 1 }}>{visit.description}</span>
                            {visit.nextServiceDate && (
                              <span style={{ color: TOKENS.info }}>следващо: {fmt(new Date(visit.nextServiceDate))}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === "reminders" && (
          <>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, margin: "0 0 4px" }}>Всички напомняния</h1>
            <p style={{ color: TOKENS.inkSoft, fontSize: 14, margin: "0 0 20px" }}>Пълен списък, вкл. ескалирани (FOLLOW_UP) напомняния.</p>
            <div style={{ background: TOKENS.surface, border: `1px solid ${TOKENS.border}`, borderRadius: 8, padding: 16 }}>
              {reminders.length === 0 && <EmptyRow text="Няма напомняния" />}
              {reminders.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).map(reminderRow)}
            </div>
          </>
        )}
      </div>

      {showClientModal && (
        <Modal title="Нов клиент" onClose={() => setShowClientModal(false)}>
          <ClientForm onSubmit={addClient} />
        </Modal>
      )}
      {showVehicleModal && (
        <Modal title="Нов автомобил" onClose={() => setShowVehicleModal(false)}>
          <VehicleForm clients={clients} onSubmit={addVehicle} />
        </Modal>
      )}
      {showVisitModal && (
        <Modal title={`Ново посещение — ${vehiclesById[showVisitModal].plate}`} onClose={() => setShowVisitModal(null)}>
          <VisitForm
            vehicle={vehiclesById[showVisitModal]}
            serviceTypes={serviceTypes}
            today={today}
            onSubmit={(data) => logVisit(showVisitModal, data)}
          />
        </Modal>
      )}
    </div>
  );
}


function EmptyRow({ text }) {
  return <div style={{ fontSize: 13.5, color: TOKENS.inkSoft, padding: "16px 4px" }}>{text}</div>;
}

function HeaderRow({ title, onAdd, addLabel }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
      <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, margin: 0 }}>{title}</h1>
      <Button variant="accent" icon={Plus} onClick={onAdd}>{addLabel}</Button>
    </div>
  );
}

function Table({ headers, rows }) {
  return (
    <div style={{ background: TOKENS.surface, border: `1px solid ${TOKENS.border}`, borderRadius: 8, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${headers.length}, 1fr)`, padding: "10px 16px", background: TOKENS.bg, fontSize: 12, fontWeight: 700, color: TOKENS.inkSoft, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {headers.map((h) => <div key={h}>{h}</div>)}
      </div>
      {rows.map((row, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: `repeat(${headers.length}, 1fr)`, padding: "12px 16px", fontSize: 14, borderTop: `1px solid ${TOKENS.border}` }}>
          {row.map((cell, j) => <div key={j}>{cell}</div>)}
        </div>
      ))}
    </div>
  );
}

function ClientForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredChannel, setPreferredChannel] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!name || !phone) return; onSubmit({ name, phone, email, preferredChannel: preferredChannel || null }); }}>
      <Field label="Име"><input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} required /></Field>
      <Field label="Телефон"><input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} required /></Field>
      <Field label="Email"><input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label="Предпочитан канал">
        <select style={inputStyle} value={preferredChannel} onChange={(e) => setPreferredChannel(e.target.value)}>
          <option value="">Автоматично (пробва всички)</option>
          <option value="EMAIL">Email</option>
          <option value="SMS">SMS</option>
          <option value="VIBER">Viber</option>
        </select>
      </Field>
      <Button type="submit" variant="accent" icon={Check}>Запази клиент</Button>
    </form>
  );
}

function VehicleForm({ clients, onSubmit }) {
  const [clientId, setClientId] = useState(clients[0]?.id || "");
  const [plate, setPlate] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [currentMileage, setCurrentMileage] = useState("");
  const [estimatedYearlyMileage, setEstimatedYearlyMileage] = useState("15000");
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (!plate || !make || !model) return;
      onSubmit({ clientId: Number(clientId), plate, make, model, currentMileage: Number(currentMileage) || 0, estimatedYearlyMileage: Number(estimatedYearlyMileage) || 15000 });
    }}>
      <Field label="Клиент">
        <select style={inputStyle} value={clientId} onChange={(e) => setClientId(e.target.value)}>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Рег. номер"><input style={inputStyle} value={plate} onChange={(e) => setPlate(e.target.value)} required /></Field>
      <div style={{ display: "flex", gap: 10 }}>
        <div style={{ flex: 1 }}><Field label="Марка"><input style={inputStyle} value={make} onChange={(e) => setMake(e.target.value)} required /></Field></div>
        <div style={{ flex: 1 }}><Field label="Модел"><input style={inputStyle} value={model} onChange={(e) => setModel(e.target.value)} required /></Field></div>
      </div>
      <Field label="Текущ пробег (km)"><input style={inputStyle} type="number" value={currentMileage} onChange={(e) => setCurrentMileage(e.target.value)} /></Field>
      <Field label="Очакван годишен пробег (km)"><input style={inputStyle} type="number" value={estimatedYearlyMileage} onChange={(e) => setEstimatedYearlyMileage(e.target.value)} /></Field>
      <Button type="submit" variant="accent" icon={Check}>Запази автомобил</Button>
    </form>
  );
}

function VisitForm({ vehicle, serviceTypes, today, onSubmit }) {
  const [date, setDate] = useState(today.toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [mileage, setMileage] = useState(vehicle.currentMileage || "");
  const [serviceTypeId, setServiceTypeId] = useState("");
  const [manualOverride, setManualOverride] = useState(false);
  const [manualNextDate, setManualNextDate] = useState("");

  const preview = useMemo(() => {
    if (manualOverride || !serviceTypeId) return null;
    const type = serviceTypes.find((t) => t.id === Number(serviceTypeId));
    if (!type) return null;
    const draft = { date: new Date(date), mileage: Number(mileage) || null };
    return computeNextService(draft, vehicle, type);
  }, [serviceTypeId, date, mileage, manualOverride]);

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      onSubmit({
        date: new Date(date),
        description,
        mileage: Number(mileage) || null,
        serviceTypeId: serviceTypeId ? Number(serviceTypeId) : null,
        manualNextDate: manualOverride && manualNextDate ? new Date(manualNextDate) : null,
      });
    }}>
      <Field label="Дата"><input style={inputStyle} type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></Field>
      <Field label="Какво е направено"><textarea style={{ ...inputStyle, minHeight: 60, resize: "vertical" }} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
      <Field label="Пробег при посещението (km)"><input style={inputStyle} type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} /></Field>
      <Field label="Тип услуга (за автоматична пресметка)">
        <select style={inputStyle} value={serviceTypeId} onChange={(e) => setServiceTypeId(e.target.value)} disabled={manualOverride}>
          <option value="">— без автоматика —</option>
          {serviceTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>

      {preview && (
        <div style={{ background: TOKENS.infoSoft, border: `1px solid ${TOKENS.border}`, borderRadius: 6, padding: "8px 12px", fontSize: 13, color: TOKENS.info, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
          <Clock size={14} /> Автоматично изчислено следващо обслужване: <b>{fmt(preview.date)}</b>{preview.mileage ? ` (при ~${preview.mileage.toLocaleString("bg-BG")} km)` : ""}
        </div>
      )}

      <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: TOKENS.inkSoft, marginBottom: 12, cursor: "pointer" }}>
        <input type="checkbox" checked={manualOverride} onChange={(e) => setManualOverride(e.target.checked)} />
        Задай ръчно следваща дата вместо автоматика
      </label>
      {manualOverride && (
        <Field label="Следващо обслужване на"><input style={inputStyle} type="date" value={manualNextDate} onChange={(e) => setManualNextDate(e.target.value)} /></Field>
      )}

      <Button type="submit" variant="accent" icon={Check}>Запази посещение</Button>
    </form>
  );
}
