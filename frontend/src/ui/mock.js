// ДЕМО ДАННИ - само за визуализация. Задачите в PLAN.md ги заменят с реални заявки към API-то.

export const CLIENTS = [
  { id: 1, name: "Иван Петров", email: "ivan@example.test", phone: "0888 000 101", cars: ["CA 1111 AA"], carText: "VW Golf", note: "1 автомобил", visits: 7, loyalty: 78 },
  { id: 2, name: "Мария Георгиева", email: "maria@example.test", phone: "0888 000 102", cars: ["PB 2222 BB"], carText: "Skoda Octavia", note: "1 автомобил", visits: 5, loyalty: 62 },
  { id: 3, name: "Георги Димитров", email: "georgi@example.test", phone: "0888 000 103", cars: ["B 3333 CC", "B 4444 CC"], carText: "Toyota Corolla, Ford Transit", note: "2 автомобила", visits: 11, loyalty: 94 },
  { id: 4, name: "Елена Стоянова", email: "elena@example.test", phone: "0888 000 104", cars: ["A 5555 EE"], carText: "Renault Clio", note: "1 автомобил", visits: 3, loyalty: 41 },
  { id: 5, name: "Петър Колев", email: "petar@example.test", phone: "0888 000 105", cars: ["CB 6666 KK"], carText: "BMW 320d", note: "1 автомобил", visits: 2, loyalty: 25 },
  { id: 6, name: "Ана Тодорова", email: "ana@example.test", phone: "0888 000 106", cars: ["EH 7777 TT"], carText: "Opel Astra", note: "1 автомобил", visits: 6, loyalty: 70 },
  { id: 7, name: "Николай Иванов", email: "niki@example.test", phone: "0888 000 107", cars: ["PA 8888 HH"], carText: "Audi A4", note: "1 автомобил", visits: 4, loyalty: 55 },
];

export const VEHICLES = [
  { id: 1, name: "VW Golf", plate: "CA 1111 AA", status: "ready", km: 128000, year: 2017, active: true, next: "04.12.2026" },
  { id: 2, name: "Skoda Octavia", plate: "PB 2222 BB", status: "waiting", km: 86500, year: 2020, active: true, next: "09.12.2026" },
  { id: 3, name: "Toyota Corolla", plate: "B 3333 CC", status: "ready", km: 54200, year: 2022, active: true, next: "24.12.2026" },
  { id: 4, name: "Ford Transit", plate: "B 4444 CC", status: "service", km: 210300, year: 2016, active: true, next: "24.11.2026" },
  { id: 5, name: "Renault Clio", plate: "A 5555 EE", status: "ready", km: 97800, year: 2018, active: true, next: "04.06.2027" },
  { id: 6, name: "BMW 320d", plate: "CB 6666 KK", status: "service", km: 164900, year: 2019, active: true, next: "15.01.2027" },
  { id: 7, name: "Opel Astra", plate: "EH 7777 TT", status: "waiting", km: 73100, year: 2021, active: false, next: "—" },
];

export const VEHICLE_STATUS = {
  ready: { label: "Готов", tone: "green" },
  service: { label: "В сервиза", tone: "amber" },
  waiting: { label: "Чака час", tone: "blue" },
};

export const JOB_STATS = [
  { label: "Нови", value: 18, note: "Чакат приемане", tone: "blue" },
  { label: "Диагностика", value: 7, note: "Преглеждат се", tone: "navy" },
  { label: "В процес", value: 12, note: "Активна работа", tone: "amber" },
  { label: "Завършени", value: 46, note: "55% от всички", tone: "green" },
];

export const STATUS_SHARE = [
  { label: "Нови", value: 18, color: "#c01f2a" },
  { label: "Диагностика", value: 7, color: "#3b82f6" },
  { label: "В процес", value: 12, color: "#f2b705" },
  { label: "Завършени", value: 46, color: "#2fa39a" },
];

export const TASKS = [
  { id: 1, title: "Обади се за потвърждение на час", plate: "CA 1111 AA", ago: "преди 2 часа" },
  { id: 2, title: "Изготви оферта за ангренажен ремък", plate: "B 4444 CC", ago: "преди 6 часа" },
  { id: 3, title: "Поръчай накладки", plate: "PB 2222 BB", ago: "преди 1 ден" },
  { id: 4, title: "Изпрати напомняне за годишен преглед", plate: "B 3333 CC", ago: "преди 1 ден" },
  { id: 5, title: "Диагностика на климатика", plate: "CB 6666 KK", ago: "преди 2 дни" },
];

export const MECHANICS = [
  { name: "Димо Стоянов", load: 55, jobs: [
    { start: 9, end: 10.5, kind: "free" },
    { start: 10.5, end: 12, kind: "booked", title: "Смяна на накладки", car: "VW Golf", plate: "CA 1111 AA" },
    { start: 12, end: 13, kind: "free" } ] },
  { name: "Красимир Илиев", load: 95, jobs: [
    { start: 9, end: 11, kind: "booked", title: "Ангренажен ремък", car: "Ford Transit", plate: "B 4444 CC" },
    { start: 11, end: 12, kind: "free" },
    { start: 12, end: 13, kind: "active", title: "Диагностика", car: "BMW 320d", plate: "CB 6666 KK" } ] },
  { name: "Стефан Марков", load: 90, jobs: [
    { start: 9, end: 12, kind: "urgent", title: "Ремонт на съединител", car: "Audi A4", plate: "PA 8888 HH" },
    { start: 12, end: 13, kind: "booked", title: "Смяна на масло", car: "Opel Astra", plate: "EH 7777 TT" } ] },
  { name: "Борис Ангелов", load: 63, jobs: [
    { start: 9, end: 10, kind: "free" },
    { start: 10, end: 11, kind: "booked", title: "Гуми", car: "Renault Clio", plate: "A 5555 EE" },
    { start: 11, end: 13, kind: "active", title: "Годишен преглед", car: "Toyota Corolla", plate: "B 3333 CC" } ] },
];

export const REMINDERS = [
  { id: 1, client: "Иван Петров", plate: "CA 1111 AA", text: "Смяна на масло", date: "04.12.2026", state: "Днес", tone: "amber" },
  { id: 2, client: "Мария Георгиева", plate: "PB 2222 BB", text: "Накладки", date: "09.12.2026", state: "Предстои", tone: "blue" },
  { id: 3, client: "Георги Димитров", plate: "B 4444 CC", text: "Ангренажен ремък", date: "24.11.2026", state: "Просрочено", tone: "red" },
  { id: 4, client: "Елена Стоянова", plate: "A 5555 EE", text: "Смяна на гуми", date: "01.12.2026", state: "Върнал се", tone: "green" },
];
