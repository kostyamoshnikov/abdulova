import { and, eq, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { contacts, events, inquiries, inquiryLinks, tasks, touches } from "@/db/schema";
import { adminData, katyaAdmin, reply, sameOriginJson } from "@/lib/katya-server";
import { filmEvent } from "@/lib/cinema";
import { phoneKey, stages } from "@/lib/crm";
import { topics } from "@/lib/portfolio";

export const dynamic = "force-dynamic";
const id = z.string().uuid();
const field = (max: number) => z.string().trim().max(max);
const due = z.string().regex(/^[1-9]\d{3}-\d{2}-\d{2}$/).refine(value => {
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
});
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("convert"), id }),
  z.object({
    action: z.literal("contact"), id: id.optional(),
    kind: z.enum(["person", "organization"]), name: field(160).min(1),
    affiliation: field(160), email: field(254).toLowerCase().refine(s => !s || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)),
    phone: field(40).refine(s => !s || (/^\+?[\d ()-]+$/.test(s) && /^\d{5,15}$/.test(phoneKey(s)))),
    social: field(300), project: field(180), details: field(2500),
    stage: z.enum(["new", "contacted", "negotiating", "agreed", "closed"]),
  }),
  z.object({
    action: z.literal("touch"), contactId: id, content: field(2500).min(1),
    channel: z.enum(["email", "call", "chat", "meeting", "note"]),
    next: field(240).min(1).optional(), due: due.optional(),
  }),
  z.object({ action: z.literal("task"), id: id.optional(), title: field(240).min(1),
    contactId: id.nullable(), eventId: id.nullable(), due }),
  z.object({ action: z.literal("complete"), id, done: z.boolean() }),
]);

export async function GET() {
  if (!await katyaAdmin()) return reply(403, "Нужен вход владельца.");
  try {
    return Response.json(await adminData(), { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return reply(503, "Не удалось загрузить данные.");
  }
}

export async function POST(request: Request) {
  if (!await katyaAdmin()) return reply(403, "Нужен вход владельца.");
  const body = await sameOriginJson(request);
  if (!body) return reply(400, "Обновите страницу и повторите попытку.");
  const parsed = action.safeParse(body);
  if (!parsed.success) {
    const key = parsed.error.issues[0]?.path[0];
    return reply(422, key === "phone" ? "Проверьте номер телефона." : key === "email"
      ? "Проверьте адрес почты." : key === "due" ? "Укажите корректный срок." : "Проверьте обязательные поля.");
  }
  const input = parsed.data;
  const now = Date.now();
  const newId = crypto.randomUUID();
  const duplicate = () => reply(409, "Карточка с этим телефоном или почтой уже есть в CRM.");
  const missing = () => reply(404, "Запись не найдена. Обновите список.");
  try {
    const db = getDb();
    const byId = (contactId: string) => db.select().from(contacts).where(eq(contacts.id, contactId)).get();
    if (input.action === "convert") {
      const link = await db.select().from(inquiryLinks).where(eq(inquiryLinks.inquiryId, input.id)).get();
      if (link) return reply(200, "Заявка уже в CRM.", link.contactId);
      const row = await db.select().from(inquiries).where(eq(inquiries.id, input.id)).get();
      if (!row) return missing();
      const email = row.email.trim().toLowerCase();
      const found = await db.select().from(contacts).where(eq(contacts.email, email)).get();
      const contactId = found?.id ?? newId;
      await db.batch([
        found ? db.update(contacts).set({updatedAt: now}).where(eq(contacts.id, contactId))
          : db.insert(contacts).values({
              id: contactId, kind: "person", name: row.name, email, phone: "", social: "",
              affiliation: "", project: row.eventTitle || topics[row.topic], stage: "new",
              details: "", createdAt: now, updatedAt: now,
            }),
        db.insert(inquiryLinks).values({inquiryId: row.id, contactId}),
        db.update(inquiries).set({status: "active"}).where(and(eq(inquiries.id, row.id), eq(inquiries.status, "new"))),
      ]);
      return reply(200, found ? "Заявка добавлена в существующую карточку." : "Создана карточка в CRM.", contactId);
    }
    if (input.action === "contact") {
      const prior = input.id ? await byId(input.id) : undefined;
      if (input.id && !prior) return missing();
      const key = phoneKey(input.phone) || null;
      if (input.email || key) {
        const matches = await db.select({id: contacts.id}).from(contacts).where(or(
          input.email ? eq(contacts.email, input.email) : undefined, key ? eq(contacts.phoneKey, key) : undefined,
        )).all();
        if (matches.some(row => row.id !== input.id)) return duplicate();
      }
      const fields = {
        name: input.name, kind: input.kind, affiliation: input.affiliation,
        email: input.email || null, phone: input.phone, phoneKey: key, social: input.social,
        project: input.project, stage: input.stage, details: input.details, updatedAt: now,
      };
      if (prior) {
        const change = db.update(contacts).set(fields).where(eq(contacts.id, prior.id));
        if (prior.stage === fields.stage) await change;
        else await db.batch([change, db.insert(touches).values({
          id: newId, contactId: prior.id, channel: "stage", createdAt: now,
          content: stages[prior.stage] + " → " + stages[fields.stage],
        })]);
      } else {
        await db.insert(contacts).values({ ...fields, id: newId, createdAt: now });
      }
      return reply(200, "Карточка сохранена.", prior?.id ?? newId);
    }
    if (input.action === "touch") {
      if (!!input.next !== !!input.due) return reply(422, "Укажите следующий шаг и срок вместе.");
      if (!await byId(input.contactId)) return missing();
      const record = db.insert(touches).values({ id: newId, contactId: input.contactId,
        channel: input.channel, content: input.content, createdAt: now });
      const bump = db.update(contacts).set({updatedAt: now}).where(eq(contacts.id, input.contactId));
      if (input.next && input.due) {
        await db.batch([record, bump, db.insert(tasks).values({ id: crypto.randomUUID(), contactId: input.contactId,
          title: input.next, due: input.due, createdAt: now })]);
      } else await db.batch([record, bump]);
      return reply(200, input.next ? "Запись и задача сохранены." : "Запись добавлена в журнал.", input.contactId);
    }
    if (input.action === "task") {
      if (input.contactId && !await byId(input.contactId)) return missing();
      if (input.eventId && input.eventId !== filmEvent.id &&
        !await db.select().from(events).where(eq(events.id, input.eventId)).get()) return missing();
      const fields = { title: input.title, due: input.due, contactId: input.contactId, eventId: input.eventId };
      if (input.id) {
        const updated = await db.update(tasks).set(fields).where(eq(tasks.id, input.id)).returning({ id: tasks.id });
        if (!updated.length) return missing();
      } else await db.insert(tasks).values({ ...fields, id: newId, createdAt: now });
      return reply(200, "Задача сохранена.", input.id ?? newId);
    }
    const changed = await db.update(tasks).set({doneAt: input.done ? now : null})
      .where(eq(tasks.id, input.id)).returning({id: tasks.id});
    return changed.length ? reply(200, input.done ? "Задача выполнена." : "Задача возвращена в работу.", input.id) : missing();
  } catch (error) {
    const reason = error instanceof Error ? String(error.cause ?? error.message) : "";
    if (/UNIQUE constraint failed: crm_contacts/.test(reason)) return duplicate();
    return reply(503, "Не удалось сохранить. Обновите данные и повторите попытку.");
  }
}
