import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { castingApplications, inquiries } from "@/db/schema";
import { isId, katyaAdmin, reply, sameOriginJson, stringValue } from "@/lib/katya-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!await katyaAdmin()) return reply(403, "Доступ к заявкам есть только у владельца сайта.");
  const input = await sameOriginJson(request);
  if (!input) return reply(400, "Проверьте форму.");
  const id = stringValue(input, "id", 36);
  const status = input.status;
  if (!isId(id) || (status !== "new" && status !== "active" && status !== "closed")) {
    return reply(422, "Выберите статус заявки.");
  }
  try {
    const db = getDb();
    const updated = input.source === "casting"
      ? await db.update(castingApplications).set({ status }).where(eq(castingApplications.id, id)).returning({ id: castingApplications.id })
      : await db.update(inquiries).set({ status }).where(eq(inquiries.id, id)).returning({ id: inquiries.id });
    return updated.length ? reply(200, "Статус сохранён.") : reply(404, "Заявка не найдена.");
  } catch {
    return reply(503, "Не удалось сохранить статус. Попробуйте ещё раз.");
  }
}
