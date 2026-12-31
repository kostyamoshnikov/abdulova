"use client";
import SiteLink from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { topics } from "@/lib/portfolio";

type Choice = { id: string; title: string };
type FormProps = { events: Choice[]; selectedEvent: string; initialTopic: "project" | "speaking" | "event" };

export function ContactForm({ events, selectedEvent, initialTopic }: FormProps) {
  const [topic, setTopic] = useState<FormProps["initialTopic"]>(initialTopic);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const key = useRef<{ text: string; id: string } | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || saved) return;
    const fields = new FormData(e.currentTarget);
    const body = {
      name: fields.get("name"), email: fields.get("email"), topic,
      eventId: fields.get("eventId"), message: fields.get("message"),
      consent: fields.has("consent"), website: fields.get("website"),
    };
    setPending(true);
    setStatus("");
    try {
      const text = JSON.stringify(body);
      if (key.current?.text !== text) key.current = { text, id: crypto.randomUUID() };
      const response = await fetch("/api/inquiries", {
        method: "POST", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, id: key.current.id }),
      });
      const data = await response.json() as { message: string };
      setStatus(data.message);
      if (response.ok) setSaved(true);
    } catch {
      setStatus("Не удалось подтвердить отправку. Повторите попытку или напишите на почту.");
    } finally {
      setPending(false);
    }
  }

  if (saved) return <div className="form-success" role="status"><h3>{status}</h3><p>Для ответа указан адрес из формы.</p></div>;

  return (
    <form method="post" action="/api/inquiries" className="inquiry-form" onSubmit={submit}>
      <fieldset disabled={pending}>
        <div className="form-row">
          <label>Имя<input name="name" maxLength={120} autoComplete="name" required /></label>
          <label>Почта<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
        </div>
        <label>Тема<select name="topic" value={topic} onChange={(e) => setTopic(e.target.value as FormProps["initialTopic"])}>
          <option value="project">{topics.project}</option>
          <option value="speaking">{topics.speaking}</option>
          {events.length > 0 && <option value="event">{topics.event}</option>}
        </select></label>
        {topic === "event" && <label>Событие<select name="eventId" defaultValue={selectedEvent} required>
          <option value="">Выберите событие</option>
          {events.map((event) => <option value={event.id} key={event.id}>{event.title}</option>)}
        </select></label>}
        <label>Сообщение<textarea name="message" rows={4} maxLength={2500} required /></label>
        <label hidden>Веб-сайт<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <label className="consent"><input name="consent" type="checkbox" required /><span>Даю ООО «АЭЛИТА ПРОДАКШЕН» <SiteLink prefetch={false} href="/dokumenty/soglasie#obrashcheniya">согласие на обработку персональных данных</SiteLink> для ответа на обращение.</span></label>
        <button className="button" type="submit">{pending ? "Отправляем…" : topic === "event" ? "Отправить заявку" : "Отправить предложение"}</button>
      </fieldset>
      {status && <p className="form-note" role="alert">{status} <a href="mailto:aelita.production@yandex.ru">Написать на почту</a></p>}
    </form>
  );
}
