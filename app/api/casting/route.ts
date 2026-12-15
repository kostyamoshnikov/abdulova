import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { castingApplications } from "@/db/schema";
import { casting, castingConsentRevision, castingOpen } from "@/lib/casting";
import { isId, reply, sameOriginJson, stringValue } from "@/lib/katya-server";

export const dynamic = "force-dynamic";

const pagesOrigin = "https://kostyamoshnikov.github.io";

function allowPages(request: Request, response: Response) {
  response.headers.set("Vary", "Origin");
  if (request.headers.get("origin") === pagesOrigin) {
    response.headers.set("Access-Control-Allow-Origin", pagesOrigin);
  }
  return response;
}

export function OPTIONS(request: Request) {
  if (request.headers.get("origin") !== pagesOrigin) return new Response(null, { status: 403 });
  return allowPages(request, new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "600",
    },
  }));
}

function webLink(value: string) {
  try {
    const url = new URL(value);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // An invalid link is handled with the rest of the form validation.
  }
  return "";
}

const retryPath = "/kasting-iov#zayavka";

export async function POST(request: Request) {
  const native = request.headers.get("content-type")?.split(";")[0] === "application/x-www-form-urlencoded";
  if (!castingOpen) {
    if (native) return new Response(null, {
      status: 303, headers: { Location: "/kasting-iov", "Cache-Control": "no-store" },
    });
    return allowPages(request, reply(410, "Приём анкет завершён."));
  }
  if (!native) return allowPages(request, await saveApplication(await sameOriginJson(request, pagesOrigin)));

  const origin = request.headers.get("origin");
  const siteOrigin = new URL(request.url).origin;
  if (!origin || (origin !== siteOrigin && origin !== pagesOrigin)) {
    return reply(403, "Откройте страницу кастинга и повторите отправку.");
  }

  let input: Record<string, unknown> | null = null;
  if (Number(request.headers.get("content-length") || 0) <= 14000) {
    const body = await request.text().catch(() => "");
    if (body && body.length <= 14000) {
      const fields = new URLSearchParams(body);
      input = Object.fromEntries(fields);
      input.consent = fields.get("consent") === "yes";
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(input)));
      const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      input.id = [key.slice(0, 8), key.slice(8, 12), key.slice(12, 16), key.slice(16, 20), key.slice(20, 32)].join("-");
    }
  }

  const result = await saveApplication(input);
  if (result.ok) return new Response(null, {
    status: 303,
    headers: { Location: "/kasting-iov?zayavka=prinyata#zayavka", "Cache-Control": "no-store" },
  });

  const { message } = await result.json() as { message: string };
  return new Response(
    `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Заявка на кастинг</title><body><main><h1>Не удалось отправить анкету</h1><p>${message}</p><a href="${retryPath}">Вернуться к анкете</a></main></body></html>`,
    { status: result.status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

async function saveApplication(input: Record<string, unknown> | null) {
  if (!input) return reply(400, "Не удалось прочитать анкету. Обновите страницу и попробуйте ещё раз.");
  const id = stringValue(input, "id", 36);
  const name = stringValue(input, "name", 120);
  const contact = stringValue(input, "contact", 180);
  const role = stringValue(input, "role", 40);
  const bio = stringValue(input, "bio", 1400);
  const photos = webLink(stringValue(input, "photos", 300));
  const video = webLink(stringValue(input, "video", 300));
  const rawWorks = typeof input.works === "string" ? input.works.trim() : "";
  const works = rawWorks ? rawWorks.split(/\s+/).map(webLink) : [];

  if (input.consentRevision !== castingConsentRevision) {
    return reply(409, "Обновите страницу и проверьте актуальный текст согласия.");
  }
  if (input.website || input.consent !== true || !isId(id) || !name || !contact || !bio
      || !casting.roles.includes(role) || !photos || !video
      || rawWorks.length > 450 || works.some(link => !link)) {
    return reply(422, "Проверьте обязательные поля, ссылки на материалы и отметку согласия.");
  }

  const application = { id, name, contact, role, bio, photos, video, works, consentRevision: castingConsentRevision };
  try {
    const db = getDb();
    const inserted = await db.insert(castingApplications).values({ ...application, receivedAt: Date.now() })
      .onConflictDoNothing().returning({ id: castingApplications.id });
    if (inserted.length) return reply(201, "Заявка на кастинг получена.", id);

    const existing = await db.select().from(castingApplications).where(eq(castingApplications.id, id)).get();
    const same = existing && existing.name === name && existing.contact === contact
      && existing.role === role && existing.bio === bio && existing.photos === photos && existing.video === video
      && existing.consentRevision === castingConsentRevision
      && JSON.stringify(existing.works) === JSON.stringify(works);
    return same ? reply(200, "Заявка на кастинг уже получена.", id)
      : reply(409, "Не удалось повторить отправку. Обновите страницу и попробуйте ещё раз.");
  } catch {
    return reply(503, "Анкета временно недоступна. Попробуйте ещё раз или свяжитесь с организатором.");
  }
}
