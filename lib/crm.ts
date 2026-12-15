import type { Contact, Touch, EventRow } from "@/db/schema";
import { filmEvent, filmPhase } from "./cinema";

export const stages = {
  new: "Новый контакт", contacted: "Связались", negotiating: "Переговоры",
  agreed: "Договорились", closed: "Завершено",
} satisfies Record<Contact["stage"], string>;

export const channels = {
  email: "Письмо", call: "Звонок", chat: "Сообщение",
  meeting: "Встреча", note: "Заметка", stage: "Смена этапа",
} satisfies Record<Touch["channel"], string>;

export const kinds = { person: "Человек", organization: "Организация" };
export function moscowInput(time: number) {
  return new Date(time + 10800000).toISOString().slice(0, 16);
}
export function dayKey(time: number) { return moscowInput(time).slice(0, 10); }
export function eventState(event: EventRow, now: number) {
  if (event.id === filmEvent.id ? filmPhase(now) === "past" : event.startsAt < now) return "past";
  if (!event.published) return "draft";
  return event.id === filmEvent.id && filmPhase(now) === "live" ? "live" : "published";
}
export const eventStates = { past: "В архиве", live: "Идёт сейчас", draft: "Черновик", published: "В афише" };
export function phoneKey(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.replace(/^8(?=\d{10}$)/, "7");
}
export function exportCsv(rows: (string | number | null)[][]) {
  const cells = rows.map(row => row.map(value => {
    const s = String(value ?? "");
    const escaped = /^[\s\u0000-\u001F]*[=+\-@]/u.test(s) || /^[\t\r\n]/.test(s) ? "'" + s : s;
    return '"' + escaped.replaceAll('"', '""') + '"';
  }).join(";"));
  return "\uFEFF" + cells.join("\r\n");
}
