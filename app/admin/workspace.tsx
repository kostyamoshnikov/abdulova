"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { CastingApplication, EventRow, InquiryRow } from "@/db/schema";
import { moscowDate, statuses, topics } from "@/lib/portfolio";

async function send(endpoint: string, fields: Record<string, unknown>) {
  const result = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields),
  });
  const output = await result.json() as { message: string };
  if (!result.ok) throw new Error(output.message);
  return output.message;
}

function EventEditor({ event }: { event?: EventRow }) {
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    setPending(true);
    setNote("");
    try {
      setNote(await send("/api/admin/events", {
        id: event?.id, title: fields.get("title"), date: fields.get("date"),
        location: fields.get("location"), description: fields.get("description"), published: fields.has("published"),
      }));
      if (!event) form.reset();
      router.refresh();
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Ошибка сохранения.");
    } finally {
      setPending(false);
    }
  }

  return <form onSubmit={submit} className="admin-form"><fieldset disabled={pending}>
    <label>Название<input required name="title" maxLength={160} defaultValue={event?.title} /></label>
    <div className="form-row">
      <label>Начало по Москве<input type="datetime-local" required name="date" defaultValue={event ? new Date(event.startsAt + 3 * 3600000).toISOString().slice(0, 16) : ""} /></label>
      <label>Место или формат<input required name="location" maxLength={180} defaultValue={event?.location} /></label>
    </div>
    <label>Описание<textarea required name="description" rows={3} maxLength={2500} defaultValue={event?.description} /></label>
    <label className="consent"><input name="published" type="checkbox" defaultChecked={event?.published} />Показывать в афише</label>
    <button className="button" type="submit">{pending ? "Сохраняем…" : "Сохранить"}</button>
  </fieldset>{note && <p role="status">{note}</p>}</form>;
}

function InquiryStatus({ id, status, source }: { id: string; status: InquiryRow["status"]; source?: "casting" }) {
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const nextStatus = new FormData(e.currentTarget).get("status");
    setPending(true);
    try {
      setNotice(await send("/api/admin/inquiries", { id, status: nextStatus, source }));
      router.refresh();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Ошибка сохранения.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <form className="status-form" onSubmit={submit}>
      <label>Статус<select name="status" defaultValue={status} disabled={pending}>
        {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <button className="outline-link" type="submit" disabled={pending}>Сохранить</button>
    </form>
    {notice && <p role="status">{notice}</p>}
  </>;
}

function InquiryItem({ item }: { item: InquiryRow }) {
  return <article className="inquiry">
    <p className="eyebrow">{topics[item.topic]} · {moscowDate(item.receivedAt)}</p>
    <h3>{item.name}</h3>
    {item.eventTitle && <p>Событие: {item.eventTitle}</p>}
    <a href={"mailto:" + item.email}>{item.email}</a>
    <p className="message">{item.message}</p>
    <InquiryStatus id={item.id} status={item.status} />
  </article>;
}

function CastingItem({ item }: { item: CastingApplication }) {
  const contact = item.contact;
  const contactLink = /^@\w{5,32}$/.test(contact)
    ? "https://t.me/" + contact.slice(1)
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? "mailto:" + encodeURIComponent(contact) : undefined;

  return <article className="inquiry">
    <p className="eyebrow">{item.role} · {moscowDate(item.receivedAt)}</p>
    <h3>{item.name}</h3>
    <p>Контакт: {contactLink ? <a href={contactLink}>{contact}</a> : contact}</p>
    <p className="message">{item.bio}</p>
    <ul className="crm-casting-materials">
      <li><a href={item.photos} target="_blank" rel="noreferrer">Фотографии</a></li>
      <li><a href={item.video} target="_blank" rel="noreferrer">Видеовизитка</a></li>
      {item.works.map((link, index) => <li key={index}><a href={link} target="_blank" rel="noreferrer">Работа {index + 1}</a></li>)}
    </ul>
    <InquiryStatus id={item.id} status={item.status} source="casting" />
  </article>;
}

export function AdminWorkspace({ events, inquiries, casting }: { events: EventRow[]; inquiries: InquiryRow[]; casting: CastingApplication[] }) {
  const [section, setSection] = useState<"inquiries" | "casting" | "events">("inquiries");

  return <>
    <nav className="admin-tabs" aria-label="Панель владельца">
      <button type="button" aria-pressed={section === "inquiries"} onClick={() => setSection("inquiries")}>Заявки</button>
      <button type="button" aria-pressed={section === "casting"} onClick={() => setSection("casting")}>Кастинг</button>
      <button type="button" aria-pressed={section === "events"} onClick={() => setSection("events")}>Афиша</button>
    </nav>
    {section === "inquiries" ? <section>
      <h2>Заявки</h2>
      {inquiries.length ? inquiries.map((item) => <InquiryItem key={item.id} item={item} />) : <p>Заявок пока нет.</p>}
    </section> : section === "casting" ? <section>
      <h2>Кастинг «ИОВ:материал»</h2>
      {casting.length ? casting.map(item => <CastingItem key={item.id} item={item} />) : <p>Анкет пока нет.</p>}
    </section> : <section>
      <h2>Афиша</h2>
      <details className="admin-card"><summary>Добавить событие</summary><EventEditor /></details>
      {events.map((event) => <details className="admin-card" key={event.id}>
        <summary>{event.title} · {moscowDate(event.startsAt)} · {event.published ? "Опубликовано" : "Черновик"}</summary>
        <EventEditor event={event} />
      </details>)}
    </section>}
  </>;
}
