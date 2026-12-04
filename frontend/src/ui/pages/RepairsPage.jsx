import { useState } from "react";
import { CalendarPlus, Lock, Send } from "lucide-react";
import { Plate } from "../Brand";
import { Avatar, Pill, Ring, Todo } from "../app/parts";
import { MECHANICS, REMINDERS } from "../mock";

const TABS = ["Прегледи", "Услуги", "Работен календар", "Съобщения"];
const HOURS = [9, 10, 11, 12];
const DAY_NAMES = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
// декември 2026
const DAYS = Array.from({ length: 31 }, (_, i) => ({ n: i + 1, name: DAY_NAMES[new Date(2026, 11, i + 1).getDay()] }));
const CALENDAR_BLANKS = (new Date(2026, 11, 1).getDay() + 6) % 7;
const time = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

function Job({ job }) {
  const style = { gridColumn: `${(job.start - 9) * 2 + 1} / ${(job.end - 9) * 2 + 1}` };
  const range = `${time(job.start)} - ${time(job.end)}`;
  if (job.kind === "free") {
    return (
      <div className="job job-free" style={style}>
        <span><CalendarPlus size={14} />{range}</span>
        <Todo task="записване на свободен час" className="book">Запиши час</Todo>
      </div>
    );
  }
  return (
    <div className={`job job-${job.kind}`} style={style}>
      <span><Lock size={14} />{range}</span>
      <strong>{job.title}</strong>
      <small>{job.car}</small>
      <small>{job.plate}</small>
    </div>
  );
}

export default function RepairsPage() {
  const [tab, setTab] = useState(TABS[2]);
  const [day, setDay] = useState(4);

  return (
    <div className="repairs">
      <div className="repairs-main">
        <div className="title-row"><div><h1>Работна карта</h1></div><Todo task="генериране на отчет" className="btn red">Генерирай отчет</Todo></div>

        <div className="two">
          <section className="box strip"><Avatar name="Георги Димитров" /><span><strong>Георги Димитров</strong><small>georgi@example.test</small></span><span><strong>0888 000 103</strong><small>Телефон</small></span><Todo task="смяна на клиент">Смени</Todo></section>
          <section className="box strip"><span><strong>Ford Transit</strong><small>2.0 TDCi</small></span><Plate number="B 4444 CC" /><span><strong>210 300 км</strong><small>Пробег</small></span><Todo task="смяна на автомобил">Смени</Todo></section>
        </div>

        <div className="two">
          <section className="box rings">
            <div><Ring value={69} label="Приход" /><span><small>Приход от клиента</small><strong>3 560 лв.</strong></span></div>
            <div><Ring value={35} label="Посещения" /><span><small>Посещения</small><strong>11</strong></span></div>
            <div><Ring value={82} label="Натоварване" /><span><small>Отчетени часове</small><strong>46 ч.</strong></span></div>
          </section>
          <section className="box order">
            <div className="group"><Pill tone="violet">Лоялен клиент</Pill><Pill tone="amber">Спешно</Pill></div>
            <h2>№6543 Смяна на ангренажен ремък</h2>
            <small>Оферта: 04.12.2026 в 09:00 · Фактура: няма · Одобрение: чака</small>
          </section>
        </div>

        <div className="subtabs" role="tablist">
          {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>)}
        </div>

        {tab !== "Работен календар" ? <section className="box"><p className="empty">Разделът „{tab}“ предстои</p></section> : (
          <>
            <div className="days">
              {DAYS.map((d) => (
                <button key={d.n} type="button" aria-pressed={d.n === day} onClick={() => setDay(d.n)}><small>{d.name}</small>{d.n}</button>
              ))}
            </div>
            <div className="box timeline">
              <div className="hours"><span />{HOURS.map((h) => <span key={h}>{time(h)}</span>)}</div>
              {MECHANICS.map((m) => (
                <div className="lane" key={m.name}>
                  <div className="mechanic"><Avatar name={m.name} /><span><strong>{m.name}</strong><small>Механик</small></span><Ring value={m.load} size={40} /></div>
                  <div className="slots">{m.jobs.map((j) => <Job key={j.start} job={j} />)}</div>
                </div>
              ))}
            </div>
          </>
        )}

        <h2 className="section-title"><Send size={18} strokeWidth={1.5} />Напомняния</h2>
        <section className="box table-box">
          <table>
            <thead><tr><th>Клиент</th><th>Номер</th><th>За какво</th><th>Дата</th><th>Статус</th><th /></tr></thead>
            <tbody>
              {REMINDERS.map((r) => (
                <tr key={r.id}><td><strong>{r.client}</strong></td><td><Plate number={r.plate} /></td><td>{r.text}</td><td>{r.date}</td><td><Pill tone={r.tone}>{r.state}</Pill></td>
                  <td className="row-actions"><Todo task="изпращане на напомняне"><Send size={14} />Изпрати</Todo></td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <aside className="repairs-side">
        <section>
          <h2>Ford Transit</h2>
          <dl>
            <div><dt>Номер</dt><dd>B 4444 CC</dd></div><div><dt>VIN</dt><dd>WF0XXXTTGX0000000</dd></div>
            <div><dt>Километри</dt><dd>210 300</dd></div><div><dt>Следващо обслужване</dt><dd><Pill tone="red">24.11.2026</Pill></dd></div>
          </dl>
        </section>
        <section>
          <h2>Декември 2026</h2>
          <div className="calendar">
            {["пн", "вт", "ср", "чт", "пт", "сб", "нд"].map((d) => <small key={d}>{d}</small>)}
            {Array.from({ length: CALENDAR_BLANKS }, (_, i) => <span key={`b${i}`} />)}
            {DAYS.map((d) => <button key={d.n} type="button" aria-pressed={d.n === day} onClick={() => setDay(d.n)}>{d.n}</button>)}
          </div>
        </section>
        <section>
          <h2>Натоварване <span className="c-red">76%</span></h2>
          <ul className="load">
            {MECHANICS.map((m) => <li key={m.name}><span>{m.name}</span><div className="bar-meter"><i style={{ width: `${m.load}%` }} /></div><small>{m.load}%</small></li>)}
          </ul>
        </section>
      </aside>
    </div>
  );
}
