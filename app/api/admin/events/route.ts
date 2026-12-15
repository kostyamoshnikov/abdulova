import { filmEvent } from "@/lib/cinema";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { isId, katyaAdmin, reply, sameOriginJson, stringValue } from "@/lib/katya-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!await katyaAdmin()) return reply(403, "Доступ к афише есть только у владельца сайта.");
  const input = await sameOriginJson(request);
  if (!input) return reply(400, "Проверьте форму.");
  const id = stringValue(input, "id", 36);
  const date = stringValue(input, "date", 16);
  const title = stringValue(input, "title", 160);
  const location = stringValue(input, "location", 180);
  const description = stringValue(input, "description", 2500);
  const startsAt = new Date(date + ":00+03:00").getTime();
  const roundTrip = Number.isFinite(startsAt) ? new Date(startsAt + 3 * 3600000).toISOString().slice(0, 16) : "";
  if ((id && !isId(id)) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date) || date !== roundTrip
      || !title || !location || !description || typeof input.published !== "boolean") {
    return reply(422, "Введите название, дату и время по Москве, место и описание.");
  }
  try {
    const fields = { title, description, location, startsAt, published: input.published };
    const db = getDb();
    if (id === filmEvent.id) {
      if (startsAt !== filmEvent.startsAt) return reply(422, "Дата связана с билетами АЭЛИТЫ.");
      await db.insert(events).values({ ...fields, id }).onConflictDoUpdate({ target: events.id, set: fields });
      return reply(200, fields.published ? "Киноразбор опубликован." : "Киноразбор скрыт из афиши.", id);
    }
    if (id) {
      const result = await db.update(events).set(fields).where(eq(events.id, id)).returning({ id: events.id });
      if (!result.length) return reply(404, "Событие не найдено.");
      return reply(200, "Событие обновлено.", id);
    }
    const eventId = crypto.randomUUID();
    await db.insert(events).values({ ...fields, id: eventId });
    return reply(201, fields.published ? "Событие добавлено в афишу." : "Сохранён черновик события.", eventId);
  } catch {
    return reply(503, "Не удалось сохранить событие. Попробуйте ещё раз.");
  }
}
