import { useState } from "react";
import { ArrowUpRight, CalendarDays, MoreVertical, Pencil, PlusCircle, Search, SlidersHorizontal, Trash2, Upload } from "lucide-react";
import { Plate } from "../Brand";
import { Avatar, Todo } from "../app/parts";
import { CLIENTS } from "../mock";
import { useResource } from "../useResource";

const TABS = ["Общ преглед", "Таблица", "Списък", "Сегменти"];
const STATS = [["Всички клиенти", "105", "12%"], ["Лоялни клиенти", "64", "24%"], ["Записани този месец", "31", "8%"]];

/**
 * Превръща клиент от API-то в ред за таблицата.
 * Връща { id, name, email, phone, cars, carText, note, visits, loyalty }.
 */
function toRow(client, vehicles) {
  // Стъпка 1: от всички коли оставяме само тези на този клиент
  const own = vehicles.filter((v) => v.clientId === client.id);

  // Стъпка 2: само номерата
  const cars = own.map((v) => v.plateNumber);

  // TODO(human): задача 1, стъпка 3 - carText: "марка модел" за всяка кола, разделени със запетая
  const carText = "";

  return {
    id: client.id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    cars,
    carText,
    note: "",
    visits: 0,
    loyalty: 0,
  };
}

export default function CustomersPage({ onLogout }) {
  const clients = useResource("/clients", onLogout);
  const vehicles = useResource("/vehicles", onLogout);
  const real = clients.status === "ready" && vehicles.status === "ready"
    ? clients.data.map((c) => toRow(c, vehicles.data)).filter(Boolean)
    : [];
  const source = real.length > 0 ? real : CLIENTS; // демо данни, докато toRow върне редове
  const [tab, setTab] = useState(TABS[0]);
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState(() => new Set([1, 2, 3]));
  const rows = source.filter((c) => [c.name, c.email, c.phone, ...c.cars].join(" ").toLowerCase().includes(query.toLowerCase()));
  const toggle = (id) => setChecked((old) => {
    const next = new Set(old);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const all = rows.length > 0 && rows.every((r) => checked.has(r.id));

  return (
    <>
      <div className="title-row">
        <div><h1>Клиенти</h1></div>
        <div className="group">
          <Todo task="импорт на клиенти"><Upload size={16} strokeWidth={1.5} />Импорт</Todo>
          <Todo task="добавяне на клиент" className="btn red"><PlusCircle size={16} />Нов клиент</Todo>
        </div>
      </div>

      <div className="subtabs" role="tablist">
        {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      <div className="stat-row">
        {STATS.map(([label, value, change]) => (
          <section className="box" key={label}>
            <header><span>{label}</span><MoreVertical size={16} strokeWidth={1.5} /></header>
            <strong>{value}</strong>
            <span className="trend"><ArrowUpRight size={14} />{change}</span>
            <small>спрямо миналия месец</small>
          </section>
        ))}
      </div>

      <div className="filters">
        <Todo task="филтър по днес">Днес</Todo>
        <Todo task="филтър по период">Последни 7 дни</Todo>
        <Todo task="избор на дати"><CalendarDays size={16} strokeWidth={1.5} />28.11 – 04.12.2026</Todo>
        <label className="searchbox"><Search size={16} strokeWidth={1.5} />
          <input placeholder="Търси" aria-label="Търси клиент" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Todo task="филтри"><SlidersHorizontal size={16} strokeWidth={1.5} />Филтри</Todo>
      </div>

      <div className="box table-box">
        <table>
          <thead>
            <tr>
              <th><input type="checkbox" aria-label="Избери всички" checked={all}
                         onChange={() => setChecked(all ? new Set() : new Set(rows.map((r) => r.id)))} /></th>
              <th>Клиент</th><th>Автомобили</th><th>Номера</th><th>Лоялност</th><th />
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td><input type="checkbox" aria-label={`Избери ${c.name}`} checked={checked.has(c.id)} onChange={() => toggle(c.id)} /></td>
                <td><div className="cell"><Avatar name={c.name} /><span><strong>{c.name}</strong><small>{c.email} · {c.phone}</small></span></div></td>
                <td><strong>{c.carText}</strong><small>{c.note}, {c.visits} посещения</small></td>
                <td><div className="plates">{c.cars.map((p) => <Plate key={p} number={p} />)}</div></td>
                <td><div className="bar-meter" title={`${c.loyalty}%`}><i style={{ width: `${c.loyalty}%` }} /></div></td>
                <td className="row-actions">
                  <Todo task="изтриване на клиент" className="icon" aria-label="Изтрий"><Trash2 size={16} strokeWidth={1.5} /></Todo>
                  <Todo task="редакция на клиент" className="icon" aria-label="Редактирай"><Pencil size={16} strokeWidth={1.5} /></Todo>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" className="empty">Няма съвпадения</td></tr>}
          </tbody>
        </table>
        <footer>
          <Todo task="странициране">Назад</Todo>
          <span>Страница 1 от 15 · избрани {checked.size}</span>
          <Todo task="странициране">Напред</Todo>
        </footer>
      </div>
    </>
  );
}
