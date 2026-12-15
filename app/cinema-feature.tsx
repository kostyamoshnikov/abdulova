"use client";

import { useEffect, useState } from "react";
import { CalendarPlus, MapPin, Video } from "lucide-react";
import type { EventRow } from "@/db/schema";
import { accountLink, eventLink, filmEnd, filmPhase, ticketLink } from "@/lib/cinema";
import { company } from "@/lib/site-documents";

const help = "mailto:" + company.email + "?subject=" +
  encodeURIComponent("Билеты на киноразбор «Одержимость» 20 декабря");

function Ticket({ format, label, description }: {
  format: "online" | "offline"; label: string; description: string;
}) {
  const Icon = format === "offline" ? MapPin : Video;
  return <a className="cinema-ticket" href={ticketLink(format)}>
    <span className="cinema-format">
      <strong><Icon size={21} strokeWidth={1.55} aria-hidden="true" />{label}</strong>
      <span>{description}</span>
    </span>
    <span className="cinema-price">1 000 ₽</span>
  </a>;
}

function BoxOffice({ venue }: { venue: string }) {
  const [paused, setPaused] = useState<boolean | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    async function check() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/afisha/sales", { signal: abort.signal });
        const status = res.ok ? await res.json() as { paused?: unknown } : null;
        setPaused(typeof status?.paused === "boolean" ? status.paused : null);
      } catch {
        if (!abort.signal.aborted) setPaused(null);
      }
    }
    void check();
    const interval = window.setInterval(check, 300000);
    document.addEventListener("visibilitychange", check);
    return () => {
      abort.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  return <div className="cinema-box">
    <div className="cinema-tickets" role="group" aria-label="Билеты на сайте АЭЛИТЫ">
      <Ticket format="offline" label="Билет в зал" description={venue} />
      <Ticket format="online" label="Онлайн-билет" description="Прямой эфир в Яндекс Телемосте" />
    </div>
    <p className="cinema-note" aria-live="polite">
      <span>{paused ? "Покупка билетов на сайте АЭЛИТЫ временно недоступна."
        : paused === false ? "Оформление билетов на сайте АЭЛИТЫ."
        : "На сайте АЭЛИТЫ возможны перебои с отправкой кода."}</span>
      {" "}<a href={help}>Написать организатору</a>
    </p>
  </div>;
}

export function CinemaFeature({ event, now }: { event: EventRow; now: number }) {
  const [phase, setPhase] = useState(() => filmPhase(now));
  useEffect(() => {
    const update = () => setPhase(filmPhase(Date.now()));
    update();
    if (phase === "past") return;
    const boundary = phase === "upcoming" ? event.startsAt : filmEnd;
    const timer = window.setTimeout(update, Math.max(0, boundary - Date.now()) + 100);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [event.startsAt, phase]);

  if (phase === "past") return <p className="agenda-empty">Киноразбор «Одержимость» состоялся. Спасибо за участие!</p>;
  const live = phase === "live";

  return <article className="cinema" aria-labelledby="cinema-name">
    <div className="cinema-cover">
      <div className="cinema-intro">
        <p className="cinema-label">
          <span>{live ? "Идёт сейчас" : "Афиша"}</span>
          <span>Киноразбор с Катей Абдуловой</span>
          <span>16+</span>
        </p>
        <h2 id="cinema-name">{event.title}</h2>
        <p className="cinema-time">
          <time dateTime="2026-12-20">20 декабря 2026</time>
          <span>17:00–20:00 МСК</span>
        </p>
      </div>
      <figure className="cinema-art">
        <img src="/images/oderzhimost-drum.png" width="1055" height="515" loading="lazy" decoding="async" alt="Барабан и палочки на афише «Одержимости»" />
      </figure>
      <div className="cinema-copy">
        <p>{event.description}</p>
        <div className="cinema-actions">
          <a className="text-link" href={eventLink}>О киноразборе</a>
          {!live && <a className="text-link" href="/oderzhimost.ics" download="Одержимость.ics">
            <CalendarPlus size={18} strokeWidth={1.6} aria-hidden="true" />В календарь
          </a>}
        </div>
      </div>
    </div>
    {live ? <a className="outline-link" href={accountLink}>Открыть мои билеты</a> : <BoxOffice venue={event.location} />}
  </article>;
}
