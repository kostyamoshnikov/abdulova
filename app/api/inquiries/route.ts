import { forMirror, mirrorOrigin } from "@/lib/public-origin";
import { filmEvent } from "@/lib/cinema";
import { and, eq, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { events, inquiries } from "@/db/schema";
import { isId, reply, sameOriginJson, stringValue } from "@/lib/katya-server";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  if (request.headers.get("origin") !== mirrorOrigin) return new Response(null,{status:403});
  return forMirror(request, new Response(null,{status:204, headers: {
    "Access-Control-Allow-Methods":"POST, OPTIONS", "Access-Control-Allow-Headers":"Content-Type", "Access-Control-Max-Age":"300"
  }}));
}

export async function POST(request: Request) {
  return forMirror(request, await receive(request));
}

async function receive(request: Request) {
  const input = await sameOriginJson(request, mirrorOrigin);
  if (!input) return reply(400, "Не удалось прочитать форму. Обновите страницу и попробуйте ещё раз.");
  const name = stringValue(input, "name", 120);
  const email = stringValue(input, "email", 254).toLowerCase();
  const topic = stringValue(input, "topic", 15);
  const message = stringValue(input, "message", 2500);
  const id = stringValue(input, "id", 36);
  const eventId = stringValue(input, "eventId", 36);
  if (input.website || input.consent !== true || !name || !message || !isId(id)
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || (topic !== "event" && topic !== "project" && topic !== "speaking")) {
    return reply(422, "Проверьте поля формы и отметьте согласие.");
  }
  try {
    const db = getDb();
    const existing = await db.select({ id: inquiries.id }).from(inquiries)
      .where(and(eq(inquiries.id, id), eq(inquiries.email, email))).get();
    if (existing) return reply(200, "Ваша заявка уже получена.", id);
    let eventTitle: string | undefined;
    if (topic === "event") {
      if (eventId === filmEvent.id) return reply(409, "Билеты на киноразбор оформляются на сайте АЭЛИТЫ.");
      if (!isId(eventId)) return reply(422, "Выберите событие из афиши.");
      const event = await db.select({ title: events.title }).from(events)
        .where(and(eq(events.id, eventId), eq(events.published, true), gte(events.startsAt, Date.now()))).get();
      if (!event) return reply(409, "Это событие больше не принимает заявки.");
      eventTitle = event.title;
    }
    const created = await db.insert(inquiries).values({
      id, name, email, topic, message, receivedAt: Date.now(), eventId: eventTitle ? eventId : null, eventTitle,
    }).onConflictDoNothing().returning({ id: inquiries.id });
    if (!created.length) {
      const retry = await db.select({ id: inquiries.id }).from(inquiries)
        .where(and(eq(inquiries.id, id), eq(inquiries.email, email))).get();
      return retry ? reply(200, "Ваша заявка уже получена.", id)
        : reply(409, "Обновите страницу и повторите отправку.");
    }
    return reply(201, topic === "event" ? "Заявка получена. Участие подтверждается отдельно." : "Предложение получено.", id);
  } catch {
    return reply(503, "Форма временно недоступна. Попробуйте отправить позже.");
  }
}
