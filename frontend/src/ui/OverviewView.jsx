import { Plate } from "./Brand";
import { Pending } from "./State";
import { formatDate } from "./format";
import { useResource } from "./useResource";

function ReminderList({ title, items, emptyText }) {
  return (
    <section className="block">
      <h2>{title} <span className="count">{items.length}</span></h2>
      <div className="panel">
        {items.length === 0 ? <p className="none">{emptyText}</p> : (
          <ul className="rows">
            {items.map((r) => (
              <li key={r.reminderId}>
                <span className="strong">{r.clientName}</span>
                <span>{[formatDate(r.dueDate), r.makeModel, r.clientPhone].join(" · ")}</span>
                <span className="end"><Plate number={r.plateNumber} /></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function OverviewView({ onLogout }) {
  const resource = useResource("/dashboard", onLogout);
  if (resource.status !== "ready") return <Pending resource={resource} />;
  const data = resource.data;
  const stats = [
    ["За днес", data.todayReminders.length],
    ["До 7 дни", data.upcomingReminders.length],
    ["Просрочени", data.overdueReminders.length],
    ["Върнали се след напомняне", data.returningClientsCount],
  ];

  return (
    <>
      <div className="page-head"><h1>Табло</h1></div>
      <dl className="stats">
        {stats.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <ReminderList title="За днес" items={data.todayReminders} emptyText="Няма напомняния за днес" />
      <ReminderList title="Предстоящи" items={data.upcomingReminders} emptyText="Няма предстоящи до 7 дни" />
      <ReminderList title="Просрочени" items={data.overdueReminders} emptyText="Няма просрочени" />
    </>
  );
}
