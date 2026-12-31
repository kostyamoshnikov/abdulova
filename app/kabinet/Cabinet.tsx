'use client'
import Connections from './Connections'
import {useEffect,useState,useCallback} from 'react'
type Program={id:string;title:string;schedule:string;materials:string;free:number;active:number;capacity:number}
type Order={id:string;email:string;status:string;amount:number|null;program:string}
type Data={briefs:{id:string;email:string;topic:string;message:string;reply:string}[];programs:Program[];orders:Order[];admin:boolean;ready:boolean}
const statuses:Record<string,string>={request:'Заявка на рассмотрении',offer:'Место зарезервировано',processing:'Проверяем оплату',paid:'Оплачено',closed:'Заявка закрыта'}
const formats:string[]=["Личная встреча", "Бизнес-лекция", "Мастермайнд"]
async function callPractice(visitor:boolean,body?:object){
 const r=await fetch(visitor?'/api/practice?view=visitor':'/api/practice',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000),...(body?{method:'POST',headers:{'Content-Type':'application/json','x-practice':'1'},body:JSON.stringify(body)}:{})})
 const v=await r.json() as Data & {error?:string;notice?:string;url?:string}
 if(!r.ok)throw Error(v.error||'Обновите страницу.')
 return v
}
export default function Cabinet({email,visitor=false}:{email:string;visitor?:boolean}){
 const api=useCallback((body?:object)=>callPractice(visitor,body),[visitor])
 const [data,set]=useState<Data>(),[busy,lock]=useState(false),[note,say]=useState(''),[type,choose]=useState(0)
 const act=useCallback(async (body?:object,form?:HTMLFormElement)=>{
  lock(true);say('')
  try{
   if(body){
    const r=await api(body)
    if(r.url){location.assign(r.url);return}
    say(r.notice||'Изменения сохранены.');form?.reset();choose(0)
   }
   set(await api())
  }catch(e){say(e instanceof TypeError || e instanceof DOMException?'Не удалось связаться с кабинетом. Проверьте соединение и нажмите «Обновить».':e instanceof Error?e.message:'Обновите страницу.')}
  finally{lock(false)}
 },[api])
 useEffect(()=>{
  const timer=window.setTimeout(()=>{
  const id=new URLSearchParams(location.search).get('order')
  if(id)history.replaceState(null,'',visitor?'/kabinet?view=visitor':'/kabinet')
  void act(id?{action:'check',id}:undefined)
  },0)
  return ()=>window.clearTimeout(timer)
 },[act,visitor])
 useEffect(()=>{
  if(!data)return
  function reveal(){
   const key=window.location.hash.slice(1)
   if(key!=='proposal'&&key!=='connect')return
   const detail=document.getElementById(key)
   if(detail instanceof HTMLDetailsElement){detail.open=true;detail.scrollIntoView({block:'start'})}
  }
  reveal()
  window.addEventListener('hashchange',reveal)
  return ()=>window.removeEventListener('hashchange',reveal)
 },[data])
 const admin=data?.admin
 function row(o:Order){
  const mine=o.email===email
  return <section key={o.id}><div className="pc-row"><strong>{statuses[o.status]}</strong>{o.amount!=null&&<b>{(o.amount/100).toLocaleString('ru-RU')} ₽</b>}</div>
  {admin&&<p>{o.email} · № {o.id}</p>}
  {admin&&o.status==='request'&&<form onSubmit={e=>{e.preventDefault();const amount=Math.round(Number(new FormData(e.currentTarget).get('price'))*100);if(confirm('Выставить '+amount/100+' ₽ для '+o.email+'?'))void act({action:'offer',id:o.id,amount})}}>
   <label>Согласованная цена за программу, ₽<input name="price" type="number" step="0.01" min="1" max="999999.99" required/></label>
   <button>Выставить цену и занять место</button></form>}
  {mine&&['offer','processing'].includes(o.status)&&(data?.ready?<button className="pc-primary" onClick={()=>act({action:'pay',id:o.id,amount:o.amount})}>Оплатить через ЮKassa</button>:<p>Онлайн-оплата временно недоступна. Ваша запись сохранена.</p>)}
  {o.status==='processing'&&<button onClick={()=>act({action:'check',id:o.id})}>Проверить оплату</button>}
  {['request','offer'].includes(o.status)&&<button onClick={()=>{if(confirm('Закрыть заявку и освободить место?'))void act({action:'close',id:o.id})}}>Отменить заявку</button>}
  </section>
 }
 return <><div className="pc-row"><span>{email} {admin?'· Управление':''}</span><button disabled={busy} onClick={()=>act()}>Обновить</button></div>
 <div role="status">{busy?'Загрузка…':note}</div>
 {data&&<fieldset disabled={busy}>
 <details id="proposal" open={typeof window!=='undefined'&&location.hash==='#proposal'}><summary>Предложить постановку спектакля</summary>
 <p>Режиссура спектакля, работа с пьесой и труппой. Условия и стоимость обсуждаются индивидуально.</p>
 <form onSubmit={e=>{e.preventDefault();void act({action:'brief',...Object.fromEntries(new FormData(e.currentTarget))},e.currentTarget)}}>
 <label>Театр, город и название проекта<input name="topic" maxLength={120} required/></label>
 <label>Предложение<textarea name="message" maxLength={4000} required placeholder="Замысел, площадка, состав, сроки репетиций и премьеры, ориентировочный бюджет и контактное лицо"/></label>
 <p>Организатор увидит вашу почту. Ответ появится в этом кабинете.</p>
 <button className="pc-primary">Отправить предложение</button></form></details>
 {!admin&&<details><summary>Запросить программу или удобную дату</summary>
 <form onSubmit={e=>{e.preventDefault();void act({action:'brief',...Object.fromEntries(new FormData(e.currentTarget))},e.currentTarget)}}>
 <label>Формат<select name="topic">{formats.map(f=><option key={f}>{f}</option>)}</select></label>
 <label>Пожелания<textarea name="message" maxLength={4000} required placeholder="Город или онлайн, удобное время, количество участников и цель встречи"/></label>
 <p>Цена по договорённости. Организатор увидит вашу электронную почту. Ответ появится в кабинете.</p>
 <button className="pc-primary">Оставить запрос</button></form></details>}
 {data.briefs.length>0&&<h2>Заявки и предложения</h2>}
 {data.briefs.map(v=><details key={v.id}><summary>{v.topic} · {v.reply?'Есть ответ':'На рассмотрении'}</summary><p>{v.email}</p><p>{v.message}</p>
 {admin?<form onSubmit={e=>{e.preventDefault();void act({action:'reply',id:v.id,reply:new FormData(e.currentTarget).get('reply')})}}><label>Ответ в кабинет автора<textarea name="reply" required maxLength={4000} defaultValue={v.reply}/></label><button>Сохранить ответ</button></form>:v.reply&&<p>Ответ организатора · {v.reply}</p>}</details>)}
 {admin&&<><Connections/><details><summary>Создать программу</summary>
 <form onSubmit={e=>{e.preventDefault();void act({action:'save',...Object.fromEntries(new FormData(e.currentTarget))},e.currentTarget)}}>
 <label>Шаблон<select value={type} onChange={e=>choose(+e.target.value)}>{formats.map((f,i)=><option value={i} key={i}>{f}</option>)}</select></label>
 <div key={type}><label>Название<input name="title" defaultValue={formats[type]} maxLength={100} required/></label>
 <label>Количество мест<input name="capacity" type="number" min="1" max="500" required defaultValue={type===0?1:type===1&&formats.length===3?30:8}/></label></div>
 <label>Описание и расписание, МСК<textarea name="schedule" maxLength={2500} required placeholder="Даты, время, длительность и формат. Видно всем вошедшим."/></label>
 <label>Материалы после оплаты<textarea name="materials" maxLength={6000} placeholder="Задания и ссылки для участников"/></label>
 <button className="pc-primary">Открыть запись</button></form></details>
 {!data.ready&&<p>ЮKassa пока не активирована. Можно принимать заявки и согласовывать суммы.</p>}</>}
 <h2>{admin?'Мои программы':'Программы и записи'}</h2>
 {!data.programs.length&&<p>Расписание уточняется. Личные встречи, бизнес-лекции и мастермайнды.</p>}
 {data.programs.map(p=>{
 const orders=data.orders.filter(o=>o.program===p.id)
 return <article key={p.id}><div className="pc-row"><small>{p.active?'Свободных мест · '+p.free+' из '+p.capacity:'Запись закрыта'}</small><small>Цена по договорённости</small></div>
 <h3>{p.title}</h3><p>{p.schedule}</p>
 {admin&&<details><summary>Настроить программу</summary>
 <form onSubmit={e=>{e.preventDefault();void act({action:'save',id:p.id,title:p.title,schedule:p.schedule,capacity:p.capacity,materials:new FormData(e.currentTarget).get('materials')})}}>
 <label>Материалы для оплативших<textarea name="materials" defaultValue={p.materials} maxLength={6000}/></label><button>Сохранить материалы</button></form>
 <button onClick={()=>act({action:'toggle',id:p.id})}>{p.active?'Закрыть запись':'Возобновить запись'}</button></details>}
 {orders.map(row)}
 {!admin&&!!p.active&&p.free>0&&!orders.some(o=>o.status!=='closed')&&<><p>При подаче заявки организатор увидит вашу электронную почту для связи. Место закрепляется после согласования цены.</p><button className="pc-primary" onClick={()=>act({action:'apply',id:p.id})}>Оставить заявку</button></>}
 {!admin&&p.materials&&<section><b>Материалы и задания</b><p>{p.materials.split(/(https?:\/\/[^\s]+)/g).map((s,i)=>i%2?<a key={i} href={s} target="_blank" rel="noreferrer">{s}</a>:s)}</p></section>}
 </article>})}</fieldset>}</>
}
