"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, Check, ChevronRight, Copy, Inbox, Search, X } from "lucide-react";
import type { Contact, Touch, EventRow, InquiryRow, CastingApplication, Task } from "@/db/schema";
import { exportCsv } from "@/lib/crm";

export type Sheet =
  | {type: "person"; id: string}
  | {type: "contact"; row?: Contact}
  | {type: "inquiry"; row: InquiryRow}
  | {type: "casting"; row: CastingApplication}
  | {type: "event"; row?: EventRow}
  | {type: "task"; row?: Task; contactId?: string; eventId?: string}
  | {type: "touch"; contactId?: string};
export type Save = (values: Record<string, unknown>, endpoint?: string, after?: (id: string) => void) => void;
export type Entry = { role: Touch["channel"] | "inquiry"; title: string; date: number; body: string; id: string; contactId: string };

export function day(date: string) {
  return new Date(date+"T12:00:00Z").toLocaleDateString("ru-RU", {day:"numeric",month:"short",year:"numeric",timeZone:"Europe/Moscow"});
}
export function shortTime(time: number) {
  return new Date(time).toLocaleString("ru-RU", {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Moscow"});
}

export function download(name: string, rows: (string | number | null)[][]) {
  const url = URL.createObjectURL(new Blob([exportCsv(rows)], {type:"text/csv;charset=utf-8"}));
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function Options({items}: {items: Record<string, string>}) {
  return <>{Object.entries(items).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</>;
}
export function SearchField({query,onChange,placeholder}: {query:string;onChange:(q:string)=>void;placeholder:string}) {
  return <label className="ka-search"><Search size={17}/><input type="search" placeholder={placeholder}
    aria-label={placeholder} value={query} onChange={e=>onChange(e.target.value)}/></label>;
}
export function Empty({children}: {children: ReactNode}) {
  return <div className="ka-empty"><Inbox size={22} strokeWidth={1.5}/>{children}</div>;
}
export function Panel({title,action,children}: {title:string;action?:ReactNode;children:ReactNode}) {
  return <section className="ka-panel">
    <header><h2>{title}</h2>{action}</header>{children}
  </section>;
}
export function Line({name,secondary,end,icon,onClick}: {
  name:string; secondary:ReactNode; end?:ReactNode; icon?:ReactNode; onClick:()=>void;
}) {
  return <button className="ka-row" type="button" onClick={onClick}>
    {icon && <span className="ka-avatar">{icon}</span>}
    <span className="ka-flex"><strong>{name}</strong><small>{secondary}</small></span>
    {end && <span className="ka-end">{end}</span>}<ChevronRight size={17}/>
  </button>;
}
export function CopyValue({value,mode}: {value?:string|null;mode:"email"|"phone"|"social"}) {
  const [state,setState] = useState("");
  if (!value) return null;
  let href: string | undefined;
  if (mode === "email") href = "mailto:" + encodeURIComponent(value).replace("%40","@");
  else if (mode === "phone") href = "tel:" + value.replace(/[^\d+]/g,"");
  else if (/^https?:\/\/[^\s]+$/i.test(value)) href = value;
  else if (/^@\w{5,32}$/.test(value)) href = "https://t.me/" + value.slice(1);
  return <div className="ka-copy"><div>{href ? <a href={href} target={mode === "social" ? "_blank" : undefined}
    rel="noreferrer">{value}</a> : value}</div>
    <button type="button" className="ka-icon" aria-label={"Скопировать " + value} title="Скопировать"
      onClick={async () => {
        try { await navigator.clipboard.writeText(value); setState("Скопировано"); }
        catch { setState("Выделите и скопируйте вручную"); }
        setTimeout(()=>setState(""), 2200);
      }}>{state === "Скопировано" ? <Check size={16}/> : <Copy size={16}/>}</button>
    {state && <small role="status">{state}</small>}
  </div>;
}

export function Drawer({title,busy,error,back,close,children,depth}: {
  title:string;busy:boolean;error:string;depth:number;back?:()=>void;close:()=>void;children:ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el = ref.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    ref.current?.scrollTo(0,0);
    ref.current?.querySelector<HTMLButtonElement>("header button")?.focus({preventScroll:true});
  },[depth,title]);
  return <dialog className="ka-sheet" aria-labelledby="sheet-heading" ref={ref}
    onCancel={e=>{e.preventDefault(); if(!busy) (back || close)();}}>
    <header>{back && <button className="ka-icon" type="button" aria-label="Назад" onClick={back} disabled={busy}><ArrowLeft size={20}/></button>}
      <h2 id="sheet-heading">{title}</h2>
      <button type="button" disabled={busy} className="ka-icon" aria-label="Закрыть" onClick={close}><X size={21}/></button>
    </header>
    {error && <p role="alert" className="ka-error">{error}</p>}
    <div className="ka-inside">{children}</div>
  </dialog>;
}
