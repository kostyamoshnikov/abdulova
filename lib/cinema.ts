import type { EventRow } from "@/db/schema";

// The organiser assigns both ticket types to this one performance. The owner's
// edits override the initial copy under the same id, including an unpublished draft.
export const filmEvent: EventRow = {
  id: "cfc3a05e-fe7e-44ae-b887-4bc8d534c125",
  title: "Одержимость",
  startsAt: Date.parse("2026-12-20T17:00:00+03:00"),
  published: true,
  location: "Калуга, ул. Билибина, 33 · лофт «Креативного бюро»",
  description: "Для кого Эндрю играет последнее соло — для себя или для Флетчера? Разберём, почему финал фильма вызывает и восторг, и тревогу.",
};

export const filmEnd = Date.parse("2026-12-20T20:00:00+03:00");
export const filmPage = "https://aelita-production.ru/razgovor-o-kino-oderzhimost/";
const campaign = "utm_source=katya_abdulova&utm_medium=referral&utm_campaign=whiplash_20261220";
export const eventLink = filmPage + "?" + campaign + "&utm_content=afisha";
export const accountLink = "https://aelita-production.ru/account/dashboard/";
export function ticketLink(format: "offline" | "online") {
  return "https://aelita-production.ru/tickets-buy/?performance=oderzhimost-2026-12-20&attendance=" +
    format + "&" + campaign + "&utm_content=" + format;
}

export function filmPhase(now: number) {
  if (now >= filmEnd) return "past";
  return now >= filmEvent.startsAt ? "live" : "upcoming";
}
