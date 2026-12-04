import { useState } from "react";
import { History, Mail, Pencil, Phone, Plus, Trash2, Wrench } from "lucide-react";
import api from "../api";
import { Plate } from "./Brand";
import { ConfirmModal, FormModal, Modal } from "./Modal";
import { Pending } from "./State";
import { formatDate, todayIso } from "./format";
import { useResource } from "./useResource";

const CLIENT_FIELDS = [
  { name: "name", label: "Име", required: true },
  { name: "phone", label: "Телефон", required: true },
  { name: "email", label: "Имейл", type: "email" },
];

const VEHICLE_FIELDS = [
  { name: "plateNumber", label: "Регистрационен номер", required: true },
  { name: "make", label: "Марка", required: true },
  { name: "model", label: "Модел", required: true },
  { name: "vin", label: "VIN" },
  { name: "currentMileage", label: "Пробег (км)", type: "number" },
];

const VISIT_FIELDS = [
  { name: "visitDate", label: "Дата на посещението", type: "date", required: true },
  { name: "description", label: "Какво е направено" },
  { name: "mileageAtVisit", label: "Пробег (км)", type: "number" },
  { name: "nextServiceDate", label: "Следващо обслужване (създава напомняне)", type: "date" },
  { name: "nextServiceMileage", label: "Следващо обслужване при (км)", type: "number" },
];

function HistoryModal({ vehicle, onClose, onLogout }) {
  const resource = useResource(`/service-visits?vehicleId=${vehicle.id}`, onLogout);
  return (
    <Modal title={`История ${vehicle.plateNumber}`} onClose={onClose}>
      <div className="modal-body">
        {resource.status !== "ready" ? <Pending resource={resource} />
          : resource.data.length === 0 ? <p>Още няма посещения</p>
          : (
            <ul className="history">
              {resource.data.map((v) => (
                <li key={v.id}>
                  <span className="strong">{formatDate(v.visitDate)}</span>
                  <span>{v.description || "Без описание"}</span>
                  <small>
                    {[v.mileageAtVisit != null && `${v.mileageAtVisit} км`,
                      v.nextServiceDate && `следващо ${formatDate(v.nextServiceDate)}`].filter(Boolean).join(" · ")}
                  </small>
                </li>
              ))}
            </ul>
          )}
      </div>
    </Modal>
  );
}

function IconButton({ label, icon: Icon, onClick }) {
  return (
    <button className="icon" type="button" aria-label={label} title={label} onClick={onClick}>
      <Icon size={16} strokeWidth={1.5} />
    </button>
  );
}

export default function ClientsView({ onLogout }) {
  const clients = useResource("/clients", onLogout);
  const vehicles = useResource("/vehicles", onLogout);
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null);

  if (clients.status !== "ready") return <Pending resource={clients} />;
  if (vehicles.status !== "ready") return <Pending resource={vehicles} />;

  const needle = query.trim().toLowerCase();
  const shown = clients.data.filter((c) => {
    const plates = vehicles.data.filter((v) => v.clientId === c.id).map((v) => v.plateNumber);
    return [c.name, c.phone, c.email, ...plates].join(" ").toLowerCase().includes(needle);
  });

  const reload = () => { clients.reload(); vehicles.reload(); };
  const close = () => setDialog(null);
  const run = async (request) => { await request; reload(); };

  return (
    <>
      <div className="page-head">
        <h1>Клиенти</h1>
        <span className="count">{clients.data.length}</span>
        <button className="primary add" type="button" onClick={() => setDialog({ type: "newClient" })}>
          <Plus size={16} strokeWidth={1.5} />Нов клиент
        </button>
      </div>

      <input className="search" type="search" aria-label="Търсене" placeholder="Търси по име, телефон или номер"
             value={query} onChange={(e) => setQuery(e.target.value)} />

      {shown.length === 0 && (
        <div className="panel"><p className="empty">{needle ? "Няма съвпадения" : "Още няма добавени клиенти"}</p></div>
      )}

      {shown.map((client) => (
        <article className="panel card" key={client.id}>
          <div className="card-head">
            <span className="strong">{client.name}</span>
            <span className="client-contact">
              <span><Phone size={16} strokeWidth={1.5} />{client.phone}</span>
              {client.email && <span><Mail size={16} strokeWidth={1.5} />{client.email}</span>}
            </span>
            <span className="end">
              <button className="quiet" type="button" onClick={() => setDialog({ type: "newVehicle", client })}>
                <Plus size={16} strokeWidth={1.5} />Кола
              </button>
              <IconButton label="Редактирай клиента" icon={Pencil} onClick={() => setDialog({ type: "editClient", client })} />
              <IconButton label="Изтрий клиента" icon={Trash2} onClick={() => setDialog({ type: "deleteClient", client })} />
            </span>
          </div>
          <ul className="rows">
            {vehicles.data.filter((v) => v.clientId === client.id).map((vehicle) => (
              <li key={vehicle.id}>
                <span><Plate number={vehicle.plateNumber} /></span>
                <span>
                  {vehicle.make} {vehicle.model}
                  {vehicle.currentMileage != null && ` · ${vehicle.currentMileage} км`}
                </span>
                <span className="end">
                  <button className="quiet" type="button" onClick={() => setDialog({ type: "newVisit", vehicle })}>
                    <Wrench size={16} strokeWidth={1.5} />Посещение
                  </button>
                  <IconButton label="История" icon={History} onClick={() => setDialog({ type: "history", vehicle })} />
                  <IconButton label="Изтрий колата" icon={Trash2} onClick={() => setDialog({ type: "deleteVehicle", vehicle })} />
                </span>
              </li>
            ))}
          </ul>
        </article>
      ))}

      {dialog?.type === "newClient" && (
        <FormModal title="Нов клиент" fields={CLIENT_FIELDS} onClose={close}
                   onSubmit={(body) => run(api.post("/clients", body))} />
      )}
      {dialog?.type === "editClient" && (
        <FormModal title="Редакция на клиент" fields={CLIENT_FIELDS} initial={dialog.client} onClose={close}
                   onSubmit={(body) => run(api.put(`/clients/${dialog.client.id}`, body))} />
      )}
      {dialog?.type === "newVehicle" && (
        <FormModal title={`Нова кола за ${dialog.client.name}`} fields={VEHICLE_FIELDS} onClose={close}
                   onSubmit={(body) => run(api.post("/vehicles", { ...body, clientId: dialog.client.id }))} />
      )}
      {dialog?.type === "newVisit" && (
        <FormModal title={`Посещение ${dialog.vehicle.plateNumber}`} fields={VISIT_FIELDS}
                   initial={{ visitDate: todayIso() }} onClose={close}
                   onSubmit={(body) => run(api.post("/service-visits", { ...body, vehicleId: dialog.vehicle.id }))} />
      )}
      {dialog?.type === "history" && <HistoryModal vehicle={dialog.vehicle} onClose={close} onLogout={onLogout} />}
      {dialog?.type === "deleteClient" && (
        <ConfirmModal title="Изтриване на клиент" onClose={close}
                      text={`${dialog.client.name} ще бъде изтрит заедно с колите, посещенията и напомнянията. Това не може да се върне.`}
                      onConfirm={() => run(api.delete(`/clients/${dialog.client.id}`))} />
      )}
      {dialog?.type === "deleteVehicle" && (
        <ConfirmModal title="Изтриване на кола" onClose={close}
                      text={`${dialog.vehicle.plateNumber} ще бъде изтрита заедно с историята и напомнянията. Това не може да се върне.`}
                      onConfirm={() => run(api.delete(`/vehicles/${dialog.vehicle.id}`))} />
      )}
    </>
  );
}
