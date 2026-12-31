"use client";

import SiteLink from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Archive, ArrowRight, ArrowUpRight, BarChart3, BookOpen, Building2, CalendarDays, Check, CheckSquare,
  ChevronRight, Download, Inbox, LayoutDashboard, LogOut, Mail, Menu, MessageSquarePlus, Pencil,
  Plus, RefreshCw, UserRound, UserRoundPlus, Users, X,
} from "lucide-react";
import type { AdminData } from "@/lib/katya-server";
import type { Contact, EventRow, InquiryRow, Task } from "@/db/schema";
import { channels, dayKey, eventState, eventStates, kinds, stages } from "@/lib/crm";
import { filmEvent } from "@/lib/cinema";
import { moscowDate, statuses, topics } from "@/lib/portfolio";
import {
  CopyValue, day, download, Drawer, Empty, Line, Options, Panel, SearchField, shortTime,
  type Entry, type Save, type Sheet,
} from "./elements";
import { ContactForm, EventForm, StatusForm, TaskForm, TouchForm } from "./editors";

const pages = {
  home: ["Обзор", LayoutDashboard], inquiries: ["Заявки", Inbox], crm: ["CRM", Users],
  tasks: ["Задачи", CheckSquare], events: ["Афиша", CalendarDays], log: ["Журнал", BookOpen],
  stats: ["Статистика", BarChart3], casting: ["Архив кастинга", Archive],
} as const;
type Page = keyof typeof pages;
const pageNames = Object.keys(pages) as Page[];
const periods:Record<string,string> = {"1":"Сегодня","7":"7 дней","30":"30 дней",all:"Всё время"};
const validPeriod = (key?:string) => key && Object.hasOwn(periods,key) ? key : "all";
const initialFilter = {tasks:"open", events:"current", stats:"30"};
const sheetTitles = {
  contact:"Карточка CRM", person:"Контакт", task:"Задача", touch:"Запись в журнал",
  event:"Событие", casting:"Анкета", inquiry:"Заявка",
};
const entries = {...channels, inquiry:"Заявка с сайта"};
const actionTitles = { crm:"Добавить контакт", tasks:"Новая задача", events:"Добавить событие", log:"Новая запись" };
const emptyFilter = "По этим условиям ничего не найдено.";
const combine = (...parts:(string | null | undefined | false)[]) => parts.filter(Boolean).join(" · ");
const taskGroup = (row:Task,today:string) => row.doneAt ? "done" : row.due < today ? "late" : row.due === today ? "today" : "later";
const taskGroups = {late:"Просрочены",today:"Сегодня",later:"Предстоящие",done:"Выполнены"};

async function request<T>(path:string, body?:Record<string,unknown>) {
  const res = await fetch("/api/admin/" + path, {
    cache:"no-store", redirect:"error", signal:AbortSignal.timeout(18000), ...(body ? {method:"POST",headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)} : {}),
  });
  if (res.status === 403 || res.status === 401) throw new Error("Сеанс завершён. Откройте панель заново для входа.");
  const json = await res.json().catch(()=>null) as (T & {message?:string}) | null;
  if (!res.ok || !json) throw new Error(json?.message || "Не удалось загрузить данные. Попробуйте ещё раз.");
  return json as T;
}

export function AdminWorkspace({initial,signOut}: {initial:AdminData;signOut:string}) {
  const [data,setData] = useState(initial);
  const [page,setPage] = useState<Page>("home");
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("all");
  const [period,setPeriod] = useState("all");
  const [kind,setKind] = useState("all");
  const [mobile,setMobile] = useState(false);
  const [stack,setStack] = useState<Sheet[]>([]);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [stale,setStale] = useState(false);
  const lock = useRef(false);
  const sheet = stack.at(-1);
  const {now,contacts,inquiries,events,tasks,touches,links,casting} = data;
  const today = dayKey(now);
  const people = new Map(contacts.map(p=>[p.id,p]));
  const agenda = new Map(events.map(e=>[e.id,e]));
  const linked = new Map(links.map(link=>[link.inquiryId,link.contactId]));
  const waiting = inquiries.filter(row=>row.status === "new");
  const open = tasks.filter(row=>!row.doneAt);
  const urgent = open.filter(row=>row.due <= today);
  const late = urgent.filter(row=>row.due < today);
  const current = events.filter(e=>eventState(e,now) !== "past").sort((a,b)=>a.startsAt-b.startsAt);
  const nextEvent = current.find(e=>e.published);
  const history:Entry[] = touches.map(t=>({role:t.channel,title:channels[t.channel],body:t.content,date:t.createdAt,id:t.id,contactId:t.contactId}));
  for (const row of inquiries) {
    const contactId = linked.get(row.id);
    if (contactId) history.push({id:row.id,contactId,role:"inquiry",title:combine(topics[row.topic],row.eventTitle),date:row.receivedAt,body:row.message});
  }
  history.sort((a,b)=>b.date-a.date);

  useEffect(()=>{
    function route() {
      const [hash,tab,span] = window.location.hash.slice(1).split("/");
      const section = pageNames.find(p=>p===hash) ?? "home";
      setPage(section);
      const fallback = section in initialFilter ? initialFilter[section as keyof typeof initialFilter] : "all";
      setFilter(section==="stats" ? validPeriod(tab || fallback) : tab || fallback);
      setPeriod(section==="inquiries" || section==="log" ? validPeriod(span) : "all");
      setQuery(""); setKind("all"); setStack([]); setMobile(false); setError("");
      window.scrollTo({top:0,behavior:"instant"});
    }
    route();
    const tick = setInterval(()=>setData(d=>({...d,now:Date.now()})),60000);
    window.addEventListener("hashchange",route);
    return ()=>{ clearInterval(tick); window.removeEventListener("hashchange",route); };
  },[]);
  useEffect(()=>{
    if (!notice) return;
    const timer = setTimeout(()=>setNotice(""),3300);
    return ()=>clearTimeout(timer);
  },[notice]);
  useEffect(()=>{
    if (!mobile) return;
    function handle(e:KeyboardEvent) { if (e.key==="Escape") setMobile(false); }
    window.addEventListener("keydown",handle);
    return ()=>window.removeEventListener("keydown",handle);
  },[mobile]);

  function show(item:Sheet) { setError(""); setNotice(""); setStack(prev=>[...prev,item]); }
  function close() { setStack([]); setError(""); }
  function back() { setStack(s=>s.slice(0,-1)); setError(""); }
  function focusPerson(id:string) { setStack([{type:"person",id}]); }
  function toPerson(id:string) { show({type:"person",id}); }
  function changeFilter(value:string,span=period) {
    setFilter(value);
    setPeriod(span);
    window.history.replaceState(null,"","#"+page+"/"+value+(span!=="all" ? "/"+span : ""));
  }
  async function run(body?:Record<string,unknown>, endpoint="crm", after?:(id:string)=>void) {
    if (lock.current) return;
    lock.current = true; setPending(true); setError(""); setNotice("");
    let response: {id:string;message:string}|undefined;
    try {
      if (body) response = await request<{id:string;message:string}>(endpoint,body);
      const updated:AdminData = await request<AdminData>("crm");
      setData(updated); setStale(false);
      if (response) {
        if (after) after(response.id);
        else if (body?.action !== "complete") back();
        setNotice(response.message);
      } else setNotice("Данные обновлены.");
    } catch (err) {
      if (response) { close(); setStale(true); }
      else setError(err instanceof Error ? err.message : "Ошибка соединения.");
    } finally { lock.current=false; setPending(false); }
  }
  const save:Save = (fields,endpoint,after)=>void run(fields,endpoint,after);
  const props = {save,pending};
  const search = query.trim().toLowerCase().replace(/\s+/g," ");
  const matches = (...parts:(string|null|undefined)[]) => !search || parts.some(p=>p?.toLowerCase().includes(search));
  const digits = /^[+()\d -]+$/.test(search) ? search.replace(/\D/g,"").replace(/^8(?=\d{10}$)/,"7") : "";
  const byPerson = (p?:Contact) => !!p && (matches(p.name,p.affiliation,p.email,p.phone,p.phoneKey,p.social,p.project,p.details)
    || !!(digits && p.phoneKey?.includes(digits)));
  const days = page==="stats" ? filter : period;
  const start = days==="all" ? "" : dayKey(now-(Number(days)-1)*86400000);
  const within = (date:number)=>!start || dayKey(date)>=start;
  const filteredPeople = contacts.filter(p=>byPerson(p) && (filter==="all" || p.stage===filter) && (kind==="all" || p.kind===kind));
  const inbox = inquiries.filter(i=>within(i.receivedAt) && (filter==="all" || filter===i.status) && (kind==="all" || kind===i.topic)
    && matches(i.name,i.email,i.message,i.eventTitle));
  const todo = tasks.filter(t=>(filter==="all" || (filter==="open" && !t.doneAt) || filter===taskGroup(t,today))
    && matches(t.title,t.contactId && people.get(t.contactId)?.name,t.eventId && agenda.get(t.eventId)?.title));
  const schedule = (filter==="past" ? events.filter(e=>eventState(e,now)==="past") : current)
    .filter(e=>(filter==="current" || eventState(e,now)===filter) && matches(e.title,e.location,e.description));
  const archive = casting.filter(i=>(filter==="all" || filter===i.status) && matches(i.name,i.role,i.contact,i.bio));
  const log = history.filter(t=>within(t.date) && (filter==="all" || filter===t.role) && (matches(t.body,t.title) || byPerson(people.get(t.contactId))));
  function toolbar(hint:string,options:Record<string,string>,extra?:Record<string,string>,csv?:()=>void) {
    return <div className="ka-tools">
      <SearchField query={query} onChange={setQuery} placeholder={hint}/>
      {extra && <select aria-label="Категория" value={kind} onChange={e=>setKind(e.target.value)}><Options items={extra}/></select>}
      <select aria-label="Фильтр" value={filter} onChange={e=>changeFilter(e.target.value)}><Options items={options}/></select>
      {(page==="inquiries" || page==="log") && <select aria-label="Период" value={period} onChange={e=>changeFilter(filter,e.target.value)}>
        <Options items={periods}/></select>}
      {csv && <button type="button" className="ka-btn" onClick={csv}><Download size={16}/> CSV</button>}
    </div>;
  }
  function taskRow(t:Task) {
    const when = taskGroup(t,today);
    const who = t.contactId ? people.get(t.contactId)?.name : "";
    const where = t.eventId ? agenda.get(t.eventId)?.title : "";
    return <div key={t.id} className={"ka-task "+when}>
      <button className="ka-tick" type="button" disabled={pending} aria-label={(t.doneAt ? "Вернуть в работу " : "Выполнить ")+t.title}
        aria-pressed={!!t.doneAt} onClick={()=>save({action:"complete",id:t.id,done:!t.doneAt})}>
        <span>{t.doneAt && <Check size={14}/>}</span></button>
      <button className="ka-flex" type="button" onClick={()=>show({type:"task",row:t})}>
        <strong>{t.title}</strong><small><time>{when==="today" ? "Сегодня" : day(t.due)}</time>{(who||where) && " · "+combine(who,where)}</small>
      </button>
      {t.contactId && sheet?.type!=="person" && <button className="ka-icon" title="Открыть контакт" aria-label={"Открыть контакт "+who} onClick={()=>toPerson(t.contactId!)}><UserRound size={17}/></button>}
    </div>;
  }
  function inquiryRow(i:InquiryRow) {
    return <Line key={i.id} name={i.name} secondary={combine(i.eventTitle || topics[i.topic],shortTime(i.receivedAt),linked.has(i.id) && "В CRM")}
      end={<span className={"ka-pill "+i.status}>{statuses[i.status]}</span>} onClick={()=>show({type:"inquiry",row:i})}/>;
  }
  function timeline(records:Entry[],personal=false) {
    return records.length ? records.map(i=><article className="ka-record" key={i.role+i.id}>
      <small>{moscowDate(i.date)} · {i.title}</small>
      {!personal && <button type="button" className="ka-link" onClick={()=>toPerson(i.contactId)}>{people.get(i.contactId)?.name} <ChevronRight size={15}/></button>}
      <p>{i.body}</p>
    </article>) : <Empty>{search || (!personal && filter!=="all") ? emptyFilter : "В журнале пока нет записей."}</Empty>;
  }
  function card(p:Contact) {
    const next = open.find(t=>t.contactId===p.id);
    return <Line key={p.id} name={p.name} icon={p.kind === "person" ? <UserRound size={18}/> : <Building2 size={18}/>}
      secondary={<>{combine(p.affiliation,p.project,p.email || p.phone || p.social) || kinds[p.kind]}
        {next && <span className={next.due<today?"ka-late":""}> · {day(next.due)} — {next.title}</span>}</>}
      end={<span className={"ka-pill "+p.stage}>{stages[p.stage]}</span>} onClick={()=>toPerson(p.id)}/>;
  }
  function eventRow(e:EventRow) {
    const state = eventState(e,now);
    return <Line key={e.id} name={e.title} secondary={combine(moscowDate(e.startsAt),e.location,e.id===filmEvent.id
      ? "Билеты АЭЛИТЫ" : "Заявок "+inquiries.filter(i=>i.eventId===e.id).length)}
      end={<span className={"ka-pill "+state}>{eventStates[state]}</span>} onClick={()=>show({type:"event",row:e})}/>;
  }

  function metrics() {
    return <div className="ka-metrics">
      {([
        ["inquiries/new","Новые заявки",waiting.length,Inbox],
        ["tasks/open","Открытые задачи",open.length,CheckSquare],
        ["crm","Контакты CRM",contacts.length,Users],
        ["events/current","Ближайшие события",current.filter(e=>e.published).length,CalendarDays],
      ] as const).map(([path,title,value,Icon])=>
        <a key={path} href={"#"+path}><Icon strokeWidth={1.6} size={20}/><strong>{value}</strong><span>{title}</span><ArrowUpRight size={16}/></a>
      )}
    </div>;
  }
  function overview() {
    return <>
      {metrics()}
      <div className="ka-dashboard">
        <div className="ka-column">
          <Panel title="Задачи" action={<a className="ka-link" href="#tasks/open">Все задачи <ArrowRight size={16}/></a>}>
            {late.length>0 && <a className="ka-late ka-summary" href="#tasks/late">Просрочено задач — {late.length}</a>}
            {open.length ? open.slice(0,4).map(taskRow) : <Empty>Открытых задач пока нет.</Empty>}
            <button className="ka-link ka-add" onClick={()=>show({type:"task"})}><Plus size={17}/>Новая задача</button>
          </Panel>
          <Panel title="Последние заявки" action={<a className="ka-link" href="#inquiries">Все заявки <ArrowRight size={16}/></a>}>
            {inquiries.length ? inquiries.slice(0,4).map(inquiryRow) : <Empty>Здесь появятся обращения с сайта.</Empty>}
          </Panel>
        </div>
        <div className="ka-column">
          <section className="ka-feature">
            <span className="ka-caption"><CalendarDays size={16}/>{nextEvent && eventState(nextEvent,now)==="live" ? "Идёт сейчас" : "Ближайшее событие"}</span>
            {nextEvent ? <>
              <div><small>{moscowDate(nextEvent.startsAt)} мск</small>
                <h2>{nextEvent.title}</h2><p>{nextEvent.location}</p></div>
              <button type="button" className="ka-btn" onClick={()=>show({type:"event",row:nextEvent})}>Открыть событие <ArrowUpRight size={17}/></button>
            </> : <><h2>Афиша</h2><button className="ka-btn" onClick={()=>show({type:"event"})}><Plus size={16}/>Добавить событие</button></>}
          </section>
          <Panel title="Быстрые действия">
            <button className="ka-quick" onClick={()=>show({type:"contact"})}><UserRoundPlus size={18}/>Добавить контакт<Plus size={16}/></button>
            <button className="ka-quick" onClick={()=>show({type:"event"})}><CalendarDays size={18}/>Добавить событие<Plus size={16}/></button>
            {contacts.length>0 && <button className="ka-quick" onClick={()=>show({type:"touch"})}><MessageSquarePlus size={18}/>Записать касание<Plus size={16}/></button>}
          </Panel>
        </div>
      </div>
    </>;
  }

  function statistics() {
    const correspond = touches.filter(t=>within(t.createdAt) && t.channel!=="note" && t.channel!=="stage");
    const arrivals = inquiries.filter(i=>within(i.receivedAt));
    const groups = (names:Record<string,string>,values:string[],path:Page) => Object.entries(names).map(([key,label])=>{
      const number = values.filter(s=>s===key).length;
      return <a className="ka-chart" key={key} href={"#"+path+"/"+key+((path==="inquiries" || path==="log") ? "/"+filter : "")}>
        <span>{label}</span><strong>{number}</strong>
        <span className="ka-bar"><i style={{width:100*number/Math.max(1,values.length)+"%"}}/></span>
      </a>;
    });
    return <>
      <div className="ka-tools"><select aria-label="Период" value={filter} onChange={e=>changeFilter(e.target.value)}>
        <Options items={periods}/></select>
        <small>Период применяется к касаниям и заявкам. Заметки и смена этапа в касания не входят.</small>
      </div>
      <div className="ka-stats">
        <Panel title={"Касания · "+correspond.length}>
          {groups({call:channels.call,email:channels.email,chat:channels.chat,meeting:channels.meeting},correspond.map(t=>t.channel),"log")}
        </Panel>
        <Panel title={"Заявки · "+arrivals.length}>
          {groups(statuses,arrivals.map(i=>i.status),"inquiries")}
          <p className="ka-summary">В CRM перенесено — {arrivals.filter(i=>linked.has(i.id)).length}</p>
        </Panel>
        <Panel title="Текущие этапы CRM">{groups(stages,contacts.map(p=>p.stage),"crm")}</Panel>
        <Panel title="Все задачи">{groups(taskGroups,tasks.map(t=>taskGroup(t,today)),"tasks")}</Panel>
      </div>
    </>;
  }

  function section() {
    const statusFilters = {all:"Все статусы",...statuses};
    switch(page) {
      case "home": return overview();
      case "stats": return statistics();
      case "crm": return <>
        {toolbar("Имя, компания, телефон, проект",{all:"Все этапы",...stages},{all:"Все контакты",person:"Люди",organization:"Организации"},
          filteredPeople.length ? ()=>download("CRM-"+today,[
            ["Тип","Имя или название","Организация или представитель","Почта","Телефон","Соцсеть","Проект","Этап","Комментарий","Следующий шаг","Срок"],
            ...filteredPeople.map(p=>{const task = open.find(t=>t.contactId===p.id);
              return [kinds[p.kind],p.name,p.affiliation,p.email,p.phone,p.social,p.project,stages[p.stage],p.details,task?.title || "",task?.due || ""];
            })]) : undefined)}
        <Panel title={"Контакты · "+filteredPeople.length}>{filteredPeople.length ? filteredPeople.map(card) :
          <Empty>{contacts.length ? emptyFilter : "Добавьте контакт или перенесите заявку с сайта в CRM."}</Empty>}</Panel>
      </>;
      case "inquiries": return <>
        {toolbar("Имя, почта, текст заявки",statusFilters,{all:"Все темы",...topics},inbox.length ? ()=>download("Inquiries-"+today,[
          ["Получена","Имя","Почта","Тема","Событие","Сообщение","Статус","В CRM"],
          ...inbox.map(i=>[moscowDate(i.receivedAt),i.name,i.email,topics[i.topic],i.eventTitle,i.message,statuses[i.status],linked.has(i.id)?"Да":"Нет"])]) : undefined)}
        <Panel title={"Заявки с сайта · "+inbox.length}>{inbox.length ? inbox.map(inquiryRow) :
          <Empty>{inquiries.length ? emptyFilter : "Здесь появятся обращения с сайта."}</Empty>}</Panel>
      </>;
      case "tasks": return <>
        {toolbar("Задача, контакт, событие",{open:"В работе",...taskGroups,all:"Все задачи"})}
        {Object.entries(taskGroups).map(([key,title])=>{
          const group = todo.filter(t=>taskGroup(t,today)===key);
          return group.length ? <Panel key={key} title={title+" · "+group.length}>{group.map(taskRow)}</Panel> : null;
        })}
        {!todo.length && <Empty>{tasks.length ? emptyFilter : "Добавьте задачу и выберите срок."}</Empty>}
      </>;
      case "events": return <>
        {toolbar("Название или место",{current:"Предстоящие и текущие",published:"В афише",draft:"Черновики",past:"Архив"})}
        <Panel title={"События · "+schedule.length}>{schedule.length ? schedule.map(eventRow) : <Empty>В этом разделе нет событий.</Empty>}</Panel>
      </>;
      case "log": return <>
        {toolbar("Имя, проект, текст записи",{all:"Все записи",...entries},undefined,log.length ? ()=>download("Journal-"+today,[
          ["Дата","Контакт","Тип","Содержание"],...log.map(t=>[moscowDate(t.date),people.get(t.contactId)?.name || "",t.title,t.body])]) : undefined)}
        <Panel title={"История общения · "+log.length}>{timeline(log)}</Panel>
      </>;
      case "casting": return <>
        <p className="ka-muted">«ИОВ:материал» · Приём анкет завершён.</p>
        {toolbar("Имя, роль, контакт",statusFilters)}
        <Panel title={"Анкеты · "+archive.length}>{archive.length ? archive.map(i=><Line key={i.id} name={i.name}
          secondary={combine(i.role,shortTime(i.receivedAt))} end={<span className="ka-pill">{statuses[i.status]}</span>}
          onClick={()=>show({type:"casting",row:i})}/>) : <Empty>{casting.length ? emptyFilter : "В архиве пока нет анкет."}</Empty>}</Panel>
      </>;
    }
  }
  function detail(p:Contact) {
    const related = tasks.filter(t=>t.contactId===p.id);
    return <>
      <div className="ka-split"><span className={"ka-pill "+p.stage}>{stages[p.stage]}</span>
        <button className="ka-link" onClick={()=>show({type:"contact",row:p})}><Pencil size={15}/>Изменить</button></div>
      <div><small>{kinds[p.kind]}</small><h3>{p.name}</h3>
        {p.affiliation && <p>{p.affiliation}</p>}
        {p.project && <p className="ka-muted">{p.project}</p>}</div>
      <div><CopyValue mode="email" value={p.email}/><CopyValue mode="phone" value={p.phone}/><CopyValue mode="social" value={p.social}/></div>
      {p.details && <p className="ka-text">{p.details}</p>}
      <div className="ka-actions">
        <button className="ka-btn light" onClick={()=>show({type:"touch",contactId:p.id})}><MessageSquarePlus size={16}/>Записать касание</button>
        <button className="ka-btn" onClick={()=>show({type:"task",contactId:p.id})}><Plus size={16}/>Задача</button>
      </div>
      {related.length>0 && <Panel title="Задачи">{related.map(taskRow)}</Panel>}
      <Panel title="История">{timeline(history.filter(t=>t.contactId===p.id),true)}</Panel>
    </>;
  }
  function sheetView(item:Sheet):ReactNode {
    switch (item.type) {
      case "contact": return <ContactForm {...props} row={item.row} show={focusPerson}/>;
      case "person": { const person = people.get(item.id); return person && detail(person); }
      case "task": return <TaskForm {...props} data={data} {...item}/>;
      case "touch": return <TouchForm {...props} data={data} contactId={item.contactId}/>;
      case "event": {
        const row = item.row;
        const related = row && inquiries.filter(i=>i.eventId===row.id);
        const work = row && tasks.filter(t=>t.eventId===row.id);
        return <>
          <EventForm {...props} event={row}/>
          {row && <>
            <Panel title="Задачи" action={<button type="button" className="ka-link" onClick={()=>show({type:"task",eventId:row.id})}><Plus size={16}/>Добавить</button>}>
              {work?.length ? work.map(taskRow) : <Empty>Задач по событию пока нет.</Empty>}
            </Panel>
            {row.id !== filmEvent.id && <Panel title="Заявки с сайта">
              {related?.length ? related.map(inquiryRow) : <Empty>Заявок пока нет.</Empty>}</Panel>}
          </>}
        </>;
      }
      case "casting": {
        const i = item.row;
        return <><small>{i.role} · {moscowDate(i.receivedAt)}</small><h3>{i.name}</h3>
          <CopyValue mode={i.contact.includes("@") && !i.contact.startsWith("@") ? "email" : "social"} value={i.contact}/>
          <p className="ka-text">{i.bio}</p>
          <div className="ka-actions">{[i.photos,i.video,...i.works].map((url,index)=>/^https:\/\//i.test(url) &&
            <a key={index} href={url} target="_blank" rel="noreferrer">{["Фото","Видеовизитка"][index] || "Работа "+(index-1)}</a>)}</div>
          <StatusForm {...props} row={i} casting/></>;
      }
      case "inquiry": {
        const i = item.row;
        const id = linked.get(i.id);
        return <>
          <small>{combine(topics[i.topic],i.eventTitle,moscowDate(i.receivedAt))}</small>
          <div><h3>{i.name}</h3><CopyValue mode="email" value={i.email}/></div>
          <p className="ka-text">{i.message}</p>
          <div className="ka-actions">
            <a className="ka-btn" href={"mailto:"+encodeURIComponent(i.email).replace("%40","@")}><Mail size={17}/>Ответить</a>
            {id ? <button className="ka-btn" onClick={()=>toPerson(id)}>Открыть в CRM<ArrowRight size={16}/></button>
              : <button disabled={pending} className="ka-btn" onClick={()=>save({action:"convert",id:i.id},"crm",focusPerson)}>
                <UserRoundPlus size={17}/>В CRM</button>}
          </div>
          {!id && <small>Заявка привяжется к контакту с этой почтой. Если карточки ещё нет, она появится в CRM. Новая заявка перейдёт в работу.</small>}
          <StatusForm row={i} {...props}/>
        </>;
      }
    }
  }
  const actions:Partial<Record<Page, Sheet>> = {crm:{type:"contact"},tasks:{type:"task"},events:{type:"event"},
    log:contacts.length ? {type:"touch"} : {type:"contact"}};
  const create = actions[page];
  const actionText = page==="log" && !contacts.length ? actionTitles.crm : actionTitles[page as keyof typeof actionTitles];
  const nav = <nav aria-label="Разделы панели">{pageNames.map(key=>{
    const [title,Icon] = pages[key];
    const count = key==="inquiries" ? waiting.length : key==="tasks" ? urgent.length : 0;
    return <a key={key} href={"#"+key} aria-current={page===key ? "page" : undefined}
      onClick={()=>{setMobile(false); if(page===key) {setQuery("");setKind("all");}}}>
      <Icon size={19} strokeWidth={1.7}/>{title}{count>0 && <span>{count}</span>}
    </a>;
  })}</nav>;
  const todayText = new Date(now).toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Moscow"});
  return <main className="ka ka-app">
    <aside className={"ka-nav"+(mobile?" opened":"")}>
      <div className="ka-brand">
        <span>Катя Абдулова</span>
        <button className="ka-icon ka-mobile" aria-label={mobile?"Закрыть меню":"Открыть меню"} aria-expanded={mobile}
          onClick={()=>setMobile(!mobile)}>{mobile?<X size={22}/>:<Menu size={22}/>}</button>
      </div>
      <div className="ka-menu">{nav}
        <footer><SiteLink prefetch={false} href="/kabinet?view=manager">Программы и заявки</SiteLink><SiteLink prefetch={false} href="/kabinet?view=visitor">Кабинет посетителя</SiteLink><small>При поддержке АЭЛИТА ПРОДАКШЕН</small><SiteLink prefetch={false} href="/"><ArrowUpRight size={18}/>На сайт</SiteLink>
          <a href={signOut} target="_top"><LogOut size={17}/>Выйти</a><p className="site-credit">Разработка — <a href="https://orgculture.ru/" target="_blank" rel="noopener noreferrer">Организованная Культурность</a></p></footer>
      </div>
    </aside>
    {mobile && <button type="button" aria-label="Свернуть меню" className="ka-scrim" onClick={()=>setMobile(false)}/>}
    <div className="ka-main">
      <header className="ka-top">
        <div><small>{todayText} · мск</small><h1>{pages[page][0]}</h1></div>
        <div className="ka-actions">
          <button className="ka-icon" title="Обновить данные" aria-label="Обновить данные" disabled={pending} onClick={()=>void run()}><RefreshCw size={17}/></button>
          {create && <button type="button" className="ka-btn light" onClick={()=>show(create)}><Plus size={17}/>{actionText}</button>}
        </div>
      </header>
      {error && !sheet && <p role="alert" className="ka-error">{error}</p>}
      {stale && <p role="alert" className="ka-error">Изменение сохранено. <button onClick={()=>void run()} className="ka-link">Обновить список</button></p>}
      {section()}
    </div>
    {!sheet && notice && <p role="status" className="ka-toast"><Check size={17}/>{notice}</p>}
    {sheet && <Drawer depth={stack.length} title={sheetTitles[sheet.type]} error={error}
      busy={pending} close={close} back={stack.length>1 ? back : undefined}>
      {notice && <p role="status" className="ka-muted">{notice}</p>}{stack.map((item,index)=>
        <div key={index+item.type} className="ka-layer" hidden={index!==stack.length-1}>{sheetView(item)}</div>)}
    </Drawer>}
  </main>;
}
