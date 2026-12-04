/** Дребни общи елементи за визуалните страници. */
export function Pill({ tone, children }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

export function Avatar({ name }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return <span className="avatar" aria-hidden="true">{initials}</span>;
}

export function Ring({ value, label, size = 56 }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox="0 0 56 56" role="img" aria-label={`${label ?? ""} ${value}%`}>
      <circle cx="28" cy="28" r={r} className="ring-track" />
      <circle cx="28" cy="28" r={r} className="ring-value" strokeDasharray={`${(value / 100) * c} ${c}`} />
      <text x="28" y="32" textAnchor="middle">{value}%</text>
    </svg>
  );
}

/** Бутон, чиято логика още не е написана - показва кой е следващият ход. */
export function Todo({ task, className = "quiet", children, ...rest }) {
  const notify = () => window.dispatchEvent(new CustomEvent("pitstop:todo", { detail: task }));
  return <button type="button" className={className} onClick={notify} {...rest}>{children}</button>;
}
