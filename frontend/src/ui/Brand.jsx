import logo from "../assets/logo.png";

export function Brand({ subtitle = false }) {
  return (
    <span className="brand">
      <img src={logo} alt="" width="36" height="36" />
      <span>
        <span className="brand-name">PITSTOP</span>
        {subtitle && <small>Auto Service Reminder</small>}
      </span>
    </span>
  );
}

/** Българска регистрационна табела - подписният детайл на PitStop. */
export function Plate({ number, large = false }) {
  return (
    <span className={large ? "plate plate-large" : "plate"}>
      <span className="plate-country" aria-hidden="true">BG</span>
      <span className="plate-number">{number}</span>
    </span>
  );
}
