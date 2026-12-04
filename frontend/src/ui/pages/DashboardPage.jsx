import { CalendarDays, ChevronRight, Plus, Send, TrendingUp, UserCheck, Reply, Wrench } from "lucide-react";
import banner from "../../assets/banner.jpg";
import { Pill, Ring, Todo } from "../app/parts";
import { JOB_STATS, STATUS_SHARE, TASKS } from "../mock";

function Donut() {
  const total = STATUS_SHARE.reduce((sum, s) => sum + s.value, 0);
  const r = 60;
  const c = 2 * Math.PI * r;
  const arcs = STATUS_SHARE.map((s, i) => ({
    ...s,
    length: (s.value / total) * c,
    offset: (STATUS_SHARE.slice(0, i).reduce((sum, x) => sum + x.value, 0) / total) * c,
  }));
  return (
    <div className="donut">
      <svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="Ремонти по статус">
        {arcs.map((a) => (
          <circle key={a.label} cx="80" cy="80" r={r} fill="none" stroke={a.color} strokeWidth="22"
                  strokeDasharray={`${a.length - 2} ${c}`} strokeDashoffset={-a.offset} transform="rotate(-90 80 80)" />
        ))}
        <text x="80" y="74" textAnchor="middle" className="donut-label">Общо</text>
        <text x="80" y="98" textAnchor="middle" className="donut-total">{total}</text>
      </svg>
      <ul>
        {STATUS_SHARE.map((s) => (
          <li key={s.label}>
            <span className="dot" style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong>{s.value}</strong>
            <small>{Math.round((s.value / total) * 100)}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <div className="title-row">
        <div><h1>Табло</h1><p>Общ преглед на сервиза</p></div>
        <Todo task="избор на период" className="quiet"><CalendarDays size={16} strokeWidth={1.5} />Всички периоди</Todo>
      </div>

      <div className="hero-banner"><img src={banner} alt="PitStop - Auto Service Reminder" /></div>

      <div className="dash-top">
        <section className="navy-card">
          <div>
            <span>Клиенти</span><strong>105</strong><small>Регистрирани</small>
            <Todo task="добавяне на клиент" className="btn red"><Plus size={16} />Нов клиент</Todo>
          </div>
          <div>
            <span>Автомобили</span><strong>142</strong><small>В базата</small>
            <Todo task="добавяне на автомобил" className="btn yellow"><Plus size={16} />Нова кола</Todo>
          </div>
        </section>
        <section className="box job-stats">
          {JOB_STATS.map((s) => (
            <div key={s.label}>
              <span className={s.tone === "green" ? "accent-green" : ""}>{s.label}</span>
              <strong>{s.value}</strong>
              <small>{s.note}</small>
              <span className={`orb orb-${s.tone}`} />
            </div>
          ))}
        </section>
      </div>

      <div className="dash-grid">
        <section className="box mini">
          <span className="eyebrow">Записвания</span>
          <strong className="big">32</strong>
          <small>Записани часове</small>
          <div className="meter"><i style={{ width: "62%", background: "#f2b705" }} /><i style={{ width: "26%", background: "#2fa39a" }} /></div>
          <dl><div><dt>Чакащи</dt><dd className="c-amber">20</dd></div><div><dt>Минали</dt><dd className="c-green">8</dd></div><div><dt>Потвърдени</dt><dd className="c-blue">4</dd></div></dl>
          <Todo task="записване на час" className="btn teal"><CalendarDays size={16} />Запиши час</Todo>
        </section>

        <section className="box mini">
          <span className="eyebrow">Напомняния</span>
          <strong className="big">58</strong>
          <small>Активни</small>
          <div className="meter"><i style={{ width: "81%", background: "#2fa39a" }} /><i style={{ width: "19%", background: "#f3b4b9" }} /></div>
          <dl><div><dt>Днес</dt><dd className="c-amber">6</dd></div><div><dt>До 7 дни</dt><dd className="c-blue">41</dd></div><div><dt>Просрочени</dt><dd className="c-red">11</dd></div></dl>
          <a className="btn blue" href="#/repairs"><Wrench size={16} />Виж всички</a>
        </section>

        <section className="box status">
          <span className="eyebrow">Ремонти</span>
          <h2>Анализ по статус</h2>
          <Donut />
        </section>

        <section className="box tasks">
          <h2>Задачи за деня <Pill tone="gray">{TASKS.length}</Pill></h2>
          <ul>
            {TASKS.map((t) => (
              <li key={t.id}>
                <input type="checkbox" aria-label={t.title} />
                <span className="grow">{t.title}</span>
                <Pill tone="red">{t.plate}</Pill>
                <small>{t.ago}</small>
                <ChevronRight size={16} strokeWidth={1.5} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <h2 className="section-title"><TrendingUp size={18} strokeWidth={1.5} />Статистика на напомнянията</h2>
      <section className="box report">
        <div className="gauge"><Ring value={64} label="Отговорили" size={128} /><span>Отговорили клиенти</span></div>
        <div className="kpi"><Send size={18} strokeWidth={1.5} /><div><span>Изпратени напомняния</span><strong>248</strong><small>последните 90 дни</small></div></div>
        <div className="kpi"><Reply size={18} strokeWidth={1.5} /><div><span>Отговорили клиенти</span><strong className="c-blue">159</strong><small>64% от изпратените</small></div></div>
        <div className="kpi"><UserCheck size={18} strokeWidth={1.5} /><div><span>Върнали се клиенти</span><strong className="c-green">97</strong><small>39% от изпратените</small></div></div>
      </section>
    </>
  );
}
