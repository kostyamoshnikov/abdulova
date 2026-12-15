import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '@/app/chatgpt-auth'
import {katyaAdmin as owner} from '@/lib/katya-server'
export const home='https://katya-abdulova.ru',name='Катя Абдулова',credit='При поддержке АЭЛИТА ПРОДАКШЕН'
const bio='Режиссёр «ИОВ:материал», куратор фестиваля «Точка Кюри», сооснователь и продюсер АЭЛИТА ПРОДАКШЕН.',intro='Личные встречи, бизнес-лекции и мастермайнды.'
const encode=(s:string)=>new TextEncoder().encode(s)
const decode=(s:string)=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const wrap=()=>crypto.subtle.importKey('raw',decode((env as unknown as Record<string,string>).PRACTICE_WRAP_KEY),'AES-GCM',false,['encrypt','decrypt'])
export async function read(id:string):Promise<Record<string,string>>{
 const row=await env.DB!.prepare('SELECT payload FROM practice_connections WHERE id=?').bind(id).first<{payload:string}>()
 if(!row)return {}
 const bytes=decode(row.payload)
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:encode(id)},await wrap(),bytes.slice(12))
 return JSON.parse(new TextDecoder().decode(data))
}
async function save(id:string,v:Record<string,string>){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encode(id)},await wrap(),encode(JSON.stringify(v)))
 const payload=btoa(String.fromCharCode(...iv,...new Uint8Array(bytes)))
 await env.DB!.prepare('INSERT OR REPLACE INTO practice_connections(id,payload) VALUES(?,?)').bind(id,payload).run()
}
async function tg(token:string,method:string,body:object={}){
 const r=await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(9000)})
 const x:any=await r.json()
 if(!r.ok||!x.ok)throw Error('Telegram')
 return x.result
}
const reply=(notice:string,status=200)=>Response.json({notice},{status,headers:{'Cache-Control':'no-store'}})
const menu={type:'web_app',text:'Открыть',web_app:{url:home+'/mini'}}
export async function configure(r:Request){
 try{
 if((r.method!=='GET'&&r.headers.get('origin')!==new URL(r.url).origin)||r.headers.get('x-practice')!=='1'||!(await getChatGPTUser())||!(await owner()))return reply('Нет доступа',403)
 if(r.method==='GET'){
  const bot=await read('bot'),pay=await read('pay')
  return reply((bot.username?'Telegram · @'+bot.username:'Telegram не подключён')+' / '+(pay.YOOKASSA_SHOP_ID?'ЮKassa · '+pay.YOOKASSA_SHOP_ID:'ЮKassa не подключена'))
 }
 const b=await r.json() as any
 if(b.kind==='bot'){
  const token=String(b.token).trim(),username=String(b.username).trim().replace(/^@/,'')
  if(!/^\d{5,16}:[a-zA-Z0-9_-]{30,80}$/.test(token))return reply('Проверьте токен BotFather.',400)
  const me=await tg(token,'getMe'),url=home+'/api/telegram'
  if(me.username.toLowerCase()!==username.toLowerCase())return reply('Токен принадлежит другому боту.',400)
  const old=await read('bot'),hook=await tg(token,'getWebhookInfo')
  if((hook.url&&hook.url!==url)||(old.username&&old.username!==me.username))return reply('Уже есть другое подключение. Оно сохранено.',409)
  const secret=old.secret||crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
  await tg(token,'setMyCommands',{commands:[{command:'start',description:'Главное меню'},{command:'about',description:'О себе и проектах'},{command:'programs',description:'Программы и запись'},{command:'stage',description:'Предложить постановку спектакля'}]})
  await tg(token,'setChatMenuButton',{menu_button:menu})
  await tg(token,'setMyDescription',{description:name+'\n'+bio+'\n'+intro+'\n'+credit})
  await tg(token,'setWebhook',{url,secret_token:secret,allowed_updates:['message']})
  await save('bot',{username:me.username,token,secret})
  return reply('Подключён @'+me.username+' · Откройте /start в Telegram.')
 }
 if(b.kind==='pay'){
  const shop=String(b.shop).trim(),key=String(b.key).trim(),vat=String(b.vat)
  if(!/^\d{2,16}$/.test(shop)||!/^live_[a-zA-Z0-9_-]+$/.test(key)||!/^([1-9]|1[0-2])$/.test(vat)||b.confirmed!=='on')return reply('Проверьте параметры действующего магазина ООО.',400)
  const old=await read('pay')
  if(old.YOOKASSA_SHOP_ID&&shop!==old.YOOKASSA_SHOP_ID)return reply('Нельзя изменить магазин для существующих платежей.',409)
  const check=await fetch('https://api.yookassa.ru/v3/me',{headers:{Authorization:'Basic '+btoa(shop+':'+key)},redirect:'error',signal:AbortSignal.timeout(9000)})
  const p:any=await check.json()
  if(!check.ok||String(p.account_id)!==shop||p.test!==false||p.status!=='enabled'||p.fiscalization_enabled!==true)return reply('Магазин или выдача чеков не подтверждены. Проверьте подключение в ЮKassa.',400)
  await save('pay',{YOOKASSA_SHOP_ID:shop,YOOKASSA_SECRET_KEY:key,YOOKASSA_VAT_CODE:vat,YOOKASSA_LIVE_SITE:'abdulova'})
  return reply('Магазин подключён. Проверьте выдачу чека при первой оплате.')
 }
 return reply('Неизвестный запрос.',400)
 }catch{return reply('Подключение не подтверждено. Проверьте данные и доступность сервиса.',502)}
}
export async function telegram(r:Request){
 try{
 const secret=r.headers.get('x-telegram-bot-api-secret-token')
 if(!secret)return new Response(null,{status:403})
 const bot=await read('bot')
 if(bot.secret!==secret)return new Response(null,{status:403})
 const m=(await r.json() as any).message
 if(m?.chat?.type==='private'&&typeof m.text==='string'){
 const cmd=m.text.split(/[ @]/)[0]
 const msg=cmd==='/about'?bio:cmd==='/programs'?intro+' Стоимость по договорённости.':cmd==='/stage'?'Режиссура спектакля, работа с пьесой и труппой. Расскажите о театре, замысле и сроках в личном кабинете.':bio+'\n\n'+intro
 await tg(bot.token,'sendMessage',{chat_id:m.chat.id,text:name+'\n\n'+msg+'\n\n'+credit,reply_markup:{inline_keyboard:[[{text:'Открыть Mini App',web_app:menu.web_app}],[{text:'Личный кабинет',url:home+'/kabinet'}],[{text:'Предложить постановку',url:home+'/kabinet#proposal'}]]}})
 }
 return new Response('ok')
 }catch{return new Response(null,{status:503})}
}
