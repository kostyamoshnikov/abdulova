'use client'
import {useState} from 'react'
export default function Connections(){
 const [msg,status]=useState(''),[busy,lock]=useState(false)
 async function run(form?:HTMLFormElement){
  lock(true);status('Проверяем подключение…')
  const body=form?JSON.stringify(Object.fromEntries(new FormData(form))):undefined
  form?.reset()
  try{
   const r=await fetch('/api/connections',{method:body?'POST':'GET',body,cache:'no-store',headers:{'x-practice':'1','Content-Type':'application/json'}})
   const v=await r.json() as {notice:string};status(v.notice)
  }catch{status('Проверьте соединение.')}finally{lock(false)}
 }
 return <details id="connect" open={typeof window!=='undefined'&&location.hash==='#connect'}><summary>Подключения · Telegram и ЮKassa</summary>
 <fieldset disabled={busy}><button type="button" onClick={()=>run()}>Проверить настройки</button><p role="status">{msg}</p>
 <form method="post" autoComplete="off" onSubmit={e=>{e.preventDefault();void run(e.currentTarget)}}>
 <h3>Telegram · Катя Абдулова</h3><a href="/mini">Посмотреть Mini App</a><input type="hidden" name="kind" value="bot"/>
 <label>Имя нового бота<input name="username" placeholder="@username" required/></label>
 <label>Токен BotFather<input type="password" autoComplete="new-password" name="token" required/></label>
 <p>Будут настроены описание, команды, кнопка Mini App и получение сообщений для этого сайта.</p>
 <button>Подключить бота</button></form>
 <form method="post" autoComplete="off" onSubmit={e=>{e.preventDefault();if(confirm('Включить реальные платежи ООО на этом сайте?'))void run(e.currentTarget)}}>
 <h3>ЮKassa · ООО «АЭЛИТА ПРОДАКШЕН»</h3>
 <input type="hidden" name="kind" value="pay"/>
 <label>Идентификатор магазина ООО (shopId)<input name="shop" required inputMode="numeric"/></label>
 <label>Секретный ключ магазина<input type="password" autoComplete="new-password" name="key" required/></label>
 <label>Код НДС ЮKassa для услуг (vat_code)<input name="vat" type="number" min="1" max="12" required/></label>
 <label><input type="checkbox" style={{width:22,minHeight:22,display:'inline'}} name="confirmed" required/> Подтверждаю, что магазин принадлежит ООО, сайт согласован, настроены чеки на полную предоплату услуг и выбран правильный код НДС.</label>
 <button>Проверить магазин и включить оплату</button></form></fieldset></details>
}
