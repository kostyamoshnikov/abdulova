"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import type { Contact, EventRow, InquiryRow, Task } from "@/db/schema";
import type { AdminData } from "@/lib/katya-server";
import { channels, dayKey, kinds, moscowInput, stages } from "@/lib/crm";
import { eventLink, filmEvent, ticketLink } from "@/lib/cinema";
import { statuses } from "@/lib/portfolio";
import { Options, type Save } from "./elements";

type Props = { save: Save; pending: boolean };
function Form({children, pending, submit, label = "Сохранить"}: {
  children:ReactNode;pending:boolean;submit:(values:Record<string,string>)=>void;label?:string;
}) {
  return <form onSubmit={e=>{
    e.preventDefault();
    if (!pending) submit(Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>);
  }}><fieldset disabled={pending}>{children}
    <button type="submit" className="ka-btn light"><Check size={17}/>{pending ? "Сохраняем…" : label}</button>
  </fieldset></form>;
}
export function ContactForm({row,save,pending,show}: Props & {row?:Contact;show:(id:string)=>void}) {
  const [company,setCompany] = useState(row?.kind === "organization");
  return <Form pending={pending} submit={fields=>save({ ...fields, action:"contact", id:row?.id }, "crm", show)}>
    <div className="ka-pair">
      <label>Тип карточки<select name="kind" defaultValue={row?.kind} onChange={e=>setCompany(e.target.value === "organization")}><Options items={kinds}/></select></label>
      <label>Этап<select name="stage" defaultValue={row?.stage}><Options items={stages}/></select></label>
    </div>
    <label>{company ? "Название организации" : "Имя и фамилия"}<input name="name" required maxLength={160} defaultValue={row?.name}/></label>
    <label>{company ? "Контактное лицо" : "Организация и должность"}<input name="affiliation" maxLength={160} defaultValue={row?.affiliation}/></label>
    <div className="ka-pair">
      <label>Почта<input name="email" type="email" maxLength={254} defaultValue={row?.email || ""}/></label>
      <label>Телефон<input name="phone" type="tel" maxLength={40} defaultValue={row?.phone}/></label>
    </div>
    <label>Соцсеть или мессенджер<input name="social" placeholder="@ник или ссылка" maxLength={300} defaultValue={row?.social}/></label>
    <label>Проект<input name="project" maxLength={180} defaultValue={row?.project}/></label>
    <label>Комментарий<textarea name="details" rows={3} maxLength={2500} defaultValue={row?.details}/></label>
  </Form>;
}

function ContactSelector({data,id,optional}: {data:AdminData;id?:string|null;optional?:boolean}) {
  return <label>Контакт<select name="contactId" required={!optional} defaultValue={id || ""}>
    <option value="">{optional ? "Без привязки" : "Выберите карточку CRM"}</option>
    {data.contacts.map(p=><option key={p.id} value={p.id}>{p.name}{p.affiliation && " · " + p.affiliation}</option>)}
  </select></label>;
}

export function TaskForm({row,contactId,eventId,save,pending,data}: Props & {
  row?:Task;contactId?:string;eventId?:string;data:AdminData;
}) {
  return <Form pending={pending} submit={v=>save({ ...v, action:"task", id:row?.id,
    contactId:v.contactId || null, eventId:v.eventId || null })}>
    <label>Что сделать<input required name="title" maxLength={240} defaultValue={row?.title}/></label>
    <label>Срок по Москве<input type="date" required name="due" defaultValue={row?.due ?? dayKey(data.now)}/></label>
    <ContactSelector data={data} id={row?.contactId ?? contactId} optional/>
    <label>Событие<select name="eventId" defaultValue={row?.eventId ?? eventId ?? ""}>
      <option value="">Без привязки</option>
      {data.events.map(event=><option key={event.id} value={event.id}>{event.title} · {dayKey(event.startsAt).split("-").reverse().join(".")}</option>)}
    </select></label>
  </Form>;
}

export function TouchForm({contactId,save,pending,data}: Props & {contactId?:string;data:AdminData}) {
  const [task,setTask] = useState(false);
  const allowed = Object.fromEntries(Object.entries(channels).filter(([key])=>key !== "stage"));
  return <Form pending={pending} label="Добавить в журнал" submit={fields=>save({ ...fields, action:"touch" })}>
    <ContactSelector data={data} id={contactId}/>
    <label>Тип записи<select name="channel"><Options items={allowed}/></select></label>
    <label>О чём договорились<textarea rows={5} name="content" required maxLength={2500}/></label>
    <label className="ka-check"><input type="checkbox" checked={task} onChange={e=>setTask(e.target.checked)}/>Запланировать следующий шаг</label>
    {task && <>
      <label>Что сделать<input name="next" required maxLength={240}/></label>
      <label>Срок по Москве<input name="due" required type="date" defaultValue={dayKey(data.now)}/></label>
    </>}
  </Form>;
}

export function EventForm({event,save,pending}: Props & {event?:EventRow}) {
  const film = event?.id === filmEvent.id;
  return <Form pending={pending} submit={fields=>save({ ...fields, id:event?.id, published:fields.published === "on" }, "events")}>
    {film && <aside className="ka-notice">
      <strong>Билеты АЭЛИТЫ</strong>
      <p>Привязаны к дате киноразбора. Заказы и оплаты хранятся у организатора. Анонс скроется 20 декабря в 20:00 мск.</p>
      <div className="ka-actions">{[["Событие",eventLink],["В зал",ticketLink("offline")],["Онлайн",ticketLink("online")]].map(([name,url])=>
        <a key={url} className="ka-link" href={url} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={16}/></a>)}</div>
    </aside>}
    <label>Название<input name="title" required maxLength={160} defaultValue={event?.title}/></label>
    <label>Начало по Москве<input type="datetime-local" readOnly={film} name="date" required defaultValue={event ? moscowInput(event.startsAt) : ""}/></label>
    <label>{film ? "Адрес зала" : "Место или формат"}<input required name="location" maxLength={180} defaultValue={event?.location}/></label>
    <label>Описание<textarea name="description" rows={4} required maxLength={2500} defaultValue={event?.description}/></label>
    <label className="ka-check"><input name="published" type="checkbox" defaultChecked={event?.published}/>Показывать в афише</label>
  </Form>;
}
export function StatusForm({row,save,pending,casting}: Props & {row:Pick<InquiryRow,"id"|"status">;casting?:boolean}) {
  return <Form pending={pending} label="Сохранить статус" submit={fields=>save({ ...fields, id:row.id, source:casting ? "casting" : "inquiry" }, "inquiries")}>
    <label>Статус заявки<select name="status" defaultValue={row.status}><Options items={statuses}/></select></label>
  </Form>;
}
