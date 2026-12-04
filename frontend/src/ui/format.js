export const formatDate = (value) => new Date(`${value}T00:00:00`).toLocaleDateString("bg-BG");

/** Днешната дата като yyyy-mm-dd по местно време. */
export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Бекендът връща или { message }, или { поле: грешка }. */
export function apiError(error) {
  if (!error.response) return "Няма връзка със сървъра";
  const data = error.response.data;
  if (data?.message) return data.message;
  const fields = data && typeof data === "object" ? Object.values(data).join(", ") : "";
  return fields || "Операцията не успя";
}
