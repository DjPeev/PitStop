import { useState } from "react";
import { Plate } from "./Brand";
import { Pending } from "./State";
import { useResource } from "./useResource";

const STATUS = { PENDING: "Предстои", SENT: "Изпратено", FAILED: "Неуспешно", OVERDUE: "Просрочено" };
const ROLE = { OWNER: "Собственик", EMPLOYEE: "Служител", ADMIN: "Администратор" };

const date = (value) => new Date(`${value}T00:00:00`).toLocaleDateString("bg-BG");

function Section({ title, items, render }) {
  return (
    <section className="block">
      <h2>{title} <span className="count">{items.length}</span></h2>
      <div className="panel">
        {items.length === 0
          ? <p className="none">Няма записи</p>
          : <ul className="rows">{items.map((item) => <li key={item.id}>{render(item)}</li>)}</ul>}
      </div>
    </section>
  );
}

function CenterDetails({ id, onLogout }) {
  const resource = useResource(`/admin/service-centers/${id}`, onLogout);
  if (resource.status !== "ready") return <Pending resource={resource} />;
  const { serviceCenter, users, clients, vehicles, visits, reminders } = resource.data;

  return (
    <div>
      <div className="page-head">
        <h1>{serviceCenter.name}</h1>
        <span className="count">{[serviceCenter.email, serviceCenter.phone, serviceCenter.address].filter(Boolean).join(" · ")}</span>
      </div>

      <Section title="Потребители" items={users} render={(u) => (
        <><span className="strong">{u.fullName}</span><span>{u.email}</span><span className="end">{ROLE[u.role] ?? u.role}</span></>
      )} />
      <Section title="Клиенти" items={clients} render={(c) => (
        <>
          <span className="strong">{c.name}</span>
          <span>{[c.phone, c.email].filter(Boolean).join(" · ")}</span>
          <span className="end">
            {vehicles.filter((v) => v.clientId === c.id).map((v) => <Plate key={v.id} number={v.plateNumber} />)}
          </span>
        </>
      )} />
      <Section title="Автомобили" items={vehicles} render={(v) => (
        <><span className="strong">{v.make} {v.model}</span><span>{[v.clientName, v.vin].filter(Boolean).join(" · ")}</span><span className="end"><Plate number={v.plateNumber} /></span></>
      )} />
      <Section title="Посещения" items={visits} render={(s) => (
        <><span className="strong">{date(s.visitDate)}</span><span>{s.description || "Без описание"}</span><span className="end"><Plate number={s.plateNumber} /></span></>
      )} />
      <Section title="Напомняния" items={reminders} render={(r) => (
        <><span className="strong">{date(r.dueDate)}</span><span>{STATUS[r.status] ?? r.status}{r.resultedInVisit ? " · клиентът е идвал" : ""}</span><span className="end"><Plate number={r.plateNumber} /></span></>
      )} />
    </div>
  );
}

export function AdminContent({ onLogout }) {
  const centers = useResource("/admin/service-centers", onLogout);
  const [selected, setSelected] = useState(null);
  if (centers.status !== "ready") return <Pending resource={centers} />;
  const list = centers.data;
  const activeId = selected ?? list[0]?.id;

  return (
    <div className="admin">
      <nav className="centers" aria-label="Сервизи">
        <p className="count">Сервизи: {list.length}</p>
        {list.map((c) => (
          <button key={c.id} type="button" aria-current={c.id === activeId ? "true" : undefined}
                  onClick={() => setSelected(c.id)}>
            <span>{c.name}</span>
            <small>{c.email}</small>
          </button>
        ))}
      </nav>
      <div className="details">
        {activeId ? <CenterDetails id={activeId} onLogout={onLogout} /> : <p className="empty">Още няма сервизи</p>}
      </div>
    </div>
  );
}
