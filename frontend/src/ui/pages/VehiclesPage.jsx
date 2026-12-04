import { useState } from "react";
import { Car, ChevronLeft, ChevronRight, MoreVertical, Plus } from "lucide-react";
import { Plate } from "../Brand";
import { Pill, Todo } from "../app/parts";
import { VEHICLES, VEHICLE_STATUS } from "../mock";

const MAKES = [...new Set(VEHICLES.map((v) => v.name.split(" ")[0]))];

export default function VehiclesPage() {
  const [query, setQuery] = useState("");
  const [make, setMake] = useState("");
  const [status, setStatus] = useState("");
  const [inactive, setInactive] = useState(() => new Set(VEHICLES.filter((v) => !v.active).map((v) => v.id)));
  const rows = VEHICLES.filter((v) =>
    `${v.name} ${v.plate}`.toLowerCase().includes(query.toLowerCase())
    && (!make || v.name.startsWith(make))
    && (!status || v.status === status));
  const count = (s) => VEHICLES.filter((v) => v.status === s).length;
  const flip = (id) => setInactive((old) => {
    const next = new Set(old);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  return (
    <>
      <div className="title-row">
        <div><h1>Управление на автомобили</h1></div>
        <p className="crumbs">Табло <ChevronRight size={14} /> <strong>Автомобили</strong></p>
      </div>

      <div className="box table-box">
        <div className="summary">
          <span>Общо: <strong>{VEHICLES.length}</strong></span>
          <span>Готови: <strong className="c-green">{count("ready")}</strong></span>
          <span>Чакат час: <strong className="c-blue">{count("waiting")}</strong></span>
          <span>В сервиза: <strong className="c-amber">{count("service")}</strong></span>
        </div>
        <div className="filters inside">
          <input className="field grow" placeholder="Търси автомобил (марка, модел, номер)" aria-label="Търси автомобил"
                 value={query} onChange={(e) => setQuery(e.target.value)} />
          <select className="field" aria-label="Марка" value={make} onChange={(e) => setMake(e.target.value)}>
            <option value="">Всички марки</option>
            {MAKES.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select className="field" aria-label="Статус" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Всички статуси</option>
            {Object.entries(VEHICLE_STATUS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
          <Todo task="добавяне на автомобил" className="btn red push"><Plus size={16} />Нов автомобил</Todo>
        </div>
        <table>
          <thead>
            <tr><th><input type="checkbox" aria-label="Избери всички" /></th><th>Автомобил</th><th>Номер</th><th>Статус</th><th>Пробег</th><th>Година</th><th>Активен</th><th>Следващо обслужване</th><th>Действия</th></tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id}>
                <td><input type="checkbox" aria-label={`Избери ${v.plate}`} /></td>
                <td><div className="cell"><span className="car-icon"><Car size={18} strokeWidth={1.5} /></span><strong>{v.name}</strong></div></td>
                <td><Plate number={v.plate} /></td>
                <td><Pill tone={VEHICLE_STATUS[v.status].tone}>{VEHICLE_STATUS[v.status].label}</Pill></td>
                <td>{v.km.toLocaleString("bg-BG")} км</td>
                <td>{v.year}</td>
                <td><button type="button" role="switch" aria-checked={!inactive.has(v.id)} aria-label={`Активен ${v.plate}`} className="switch" onClick={() => flip(v.id)} /></td>
                <td>{v.next}</td>
                <td><Todo task="меню с действия" className="icon" aria-label="Действия"><MoreVertical size={16} /></Todo></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="9" className="empty">Няма съвпадения</td></tr>}
          </tbody>
        </table>
        <footer>
          <span>Показани {rows.length} от {VEHICLES.length} автомобила</span>
          <span className="group">
            <Todo task="странициране" className="icon" aria-label="Назад"><ChevronLeft size={16} /></Todo>
            1 от 1
            <Todo task="странициране" className="icon" aria-label="Напред"><ChevronRight size={16} /></Todo>
          </span>
        </footer>
      </div>
    </>
  );
}
