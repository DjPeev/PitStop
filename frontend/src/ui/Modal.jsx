import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { apiError } from "./format";

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("input")?.focus(); // иначе фокусът отива на бутона за затваряне
  }, []);

  return (
    <dialog ref={ref} className="modal" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="modal-head">
        <h2>{title}</h2>
        <button className="icon" type="button" aria-label="Затвори" onClick={onClose}>
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

/**
 * Форма в прозорец. fields: [{ name, label, type, required }].
 * onSubmit получава стойностите; празните полета се пращат като null.
 */
export function FormModal({ title, fields, initial = {}, submitLabel = "Запази", onSubmit, onClose }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ""])));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = Object.fromEntries(fields.map((f) => {
      const raw = String(values[f.name]).trim();
      if (raw === "") return [f.name, null];
      return [f.name, f.type === "number" ? Number(raw) : raw];
    }));
    try {
      await onSubmit(body);
      onClose();
    } catch (err) {
      setError(apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form className="modal-body" onSubmit={submit}>
        {fields.map((f) => (
          <label key={f.name}>
            <span>{f.label}</span>
            <input type={f.type ?? "text"} required={f.required} min={f.type === "number" ? 0 : undefined}
                   value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
          </label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" type="submit" disabled={busy}>{submitLabel}</button>
      </form>
    </Modal>
  );
}

export function ConfirmModal({ title, text, onConfirm, onClose }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="modal-body">
        <p>{text}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button className="quiet" type="button" onClick={onClose}>Отказ</button>
          <button className="danger" type="button" onClick={confirm} disabled={busy}>Изтрий</button>
        </div>
      </div>
    </Modal>
  );
}

