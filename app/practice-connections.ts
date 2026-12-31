import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '@/app/chatgpt-auth'
import {katyaAdmin as owner} from '@/lib/katya-server'
export const home='https://katya-abdulova.devotedsnipe8.chatgpt.site',name='Катя Абдулова',credit='При поддержке АЭЛИТА ПРОДАКШЕН'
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
 const x=await r.json() as {ok:boolean;result:{username:string;url?:string;message_id?:number;web_app?:{url:string}}}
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
  if(valid(bot)){
   const hook=await tg(bot.token,'getWebhookInfo')
   if(hook.url!==hookUrl)return reply('Проверьте адрес приёма сообщений Telegram.',409)
  }
  return reply((valid(bot)?'Telegram · @'+bot.username:'Telegram не подключён')+' / '+(pay.YOOKASSA_SHOP_ID?'ЮKassa · '+pay.YOOKASSA_SHOP_ID:'ЮKassa не подключена'))
 }
 const b=await r.json() as Record<string,unknown>
 if(b.kind==='bot'){
  const token=String(b.token).trim(),username=String(b.username).trim().replace(/^@/,'')
  if(!/^\d{5,16}:[a-zA-Z0-9_-]{30,80}$/.test(token))return reply('Проверьте токен BotFather.',400)
  if(username.toLowerCase()!==expected.toLowerCase())return reply('Проверьте имя бота.',400)
  const me=await tg(token,'getMe'),url=hookUrl
  if(me.username.toLowerCase()!==username.toLowerCase())return reply('Токен принадлежит другому боту.',400)
  const old=await read('bot'),hook=await tg(token,'getWebhookInfo')
  if((hook.url&&hook.url!==url&&hook.url!==web+'/api/telegram')||(old.username&&old.username!==me.username))return reply('Уже есть другое подключение. Оно сохранено.',409)
  const secret=old.secret||crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
  await tg(token,'setMyCommands',{commands:[{command:'start',description:'Главное меню'},{command:'about',description:'О себе и проектах'},{command:'programs',description:'Программы и запись'},{command:'stage',description:'Предложить постановку спектакля'},{command:'support',description:'Связаться с командой'},{command:'privacy',description:'Обработка данных'}]})
  await tg(token,'setMyCommands',{language_code:'en',commands:[{command:'start',description:'Main menu'},{command:'about',description:'About'},{command:'programs',description:'Programmes'},{command:'stage',description:'Propose a production'},{command:'support',description:'Contact the team'},{command:'privacy',description:'Privacy policy'}]})
  await tg(token,'setChatMenuButton',{menu_button:menu})
  await tg(token,'setMyDescription',{description:name+'\n'+bio+'\n'+intro+'\n'+credit})
  await tg(token,'setWebhook',{url,secret_token:secret,allowed_updates:['message','callback_query']})
  const installed=await tg(token,'getWebhookInfo'),button=await tg(token,'getChatMenuButton')
  if(installed.url!==url||button?.web_app?.url!==home+'/mini')throw Error('incomplete')
  await save('bot',{username:me.username,token,secret,url,active:'1'})
  return reply('Подключён @'+me.username+' · Откройте /start в Telegram.')
 }
 if(b.kind==='pay'){
  const shop=String(b.shop).trim(),key=String(b.key).trim(),vat=String(b.vat)
  if(!/^\d{2,16}$/.test(shop)||!/^live_[a-zA-Z0-9_-]+$/.test(key)||!/^([1-9]|1[0-2])$/.test(vat)||b.confirmed!=='on')return reply('Проверьте параметры действующего магазина ООО.',400)
  const old=await read('pay')
  if(old.YOOKASSA_SHOP_ID&&shop!==old.YOOKASSA_SHOP_ID)return reply('Нельзя изменить магазин для существующих платежей.',409)
  const check=await fetch('https://api.yookassa.ru/v3/me',{headers:{Authorization:'Basic '+btoa(shop+':'+key)},redirect:'error',signal:AbortSignal.timeout(9000)})
  const p=await check.json() as Record<string,unknown>
  if(!check.ok||String(p.account_id)!==shop||p.test!==false||p.status!=='enabled'||p.fiscalization_enabled!==true)return reply('Магазин или выдача чеков не подтверждены. Проверьте подключение в ЮKassa.',400)
  await save('pay',{YOOKASSA_SHOP_ID:shop,YOOKASSA_SECRET_KEY:key,YOOKASSA_VAT_CODE:vat,YOOKASSA_LIVE_SITE:'abdulova'})
  return reply('Магазин подключён. Проверьте выдачу чека при первой оплате.')
 }
 return reply('Неизвестный запрос.',400)
 }catch{return reply('Подключение не подтверждено. Проверьте данные и доступность сервиса.',502)}
}
const expected='katya_abdulovaBot'
const web='https://katya-abdulova.ru'
const hookUrl=home+'/api/telegram'
const rev='2026-12-20'
const config=()=>env as unknown as Record<string,string>
function enabled(){
 const e=config()
 return !!(e.SUPPORT_ENDPOINT?.match(/^https:\/\/functions\.yandexcloud\.net\/[a-z0-9_-]{8,64}$/)&&e.SUPPORT_KEY?.length>=32)
}
// Per-project allowlisted Russian store. Never fall back to local inbox storage.
async function inbox(action:string,params:Record<string,unknown>={}){
 if(!enabled())throw Error('disabled')
 const e=config()
 const res=await fetch(e.SUPPORT_ENDPOINT,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000),headers:{'Content-Type':'application/json','X-Support-Key':e.SUPPORT_KEY},body:JSON.stringify({project:'abdulova',action,...params})})
 if(!res.ok)throw Error('inbox')
 return await res.json() as {ok:boolean;rows?:Ticket[];chat?:string;id?:string;key?:string;lang?:string}
}
type Ticket={id:string;created:number;text:string;reply?:string;state:string}
const result=(o:object,status=200)=>Response.json(o,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
export async function support(req:Request){
 try{
  if(req.headers.get('x-practice')!=='1'||(req.method==='POST'&&req.headers.get('origin')!==new URL(req.url).origin)||!(await getChatGPTUser())||!(await owner()))return result({},403)
  if(!enabled())return result({ready:false,rows:[]},req.method==='GET'?200:503)
  if(req.method==='GET'){
   const {rows}=await inbox('list')
   if(!rows)throw Error()
   return result({ready:true,rows:rows.map(({id,created,text,reply,state})=>({id,created,text,reply,state}))})
  }
  const b=await req.json() as {id:string;answer:string}
  if(!/^t[0-9]{1,16}$/.test(b.id)||typeof b.answer!=='string'||!b.answer.trim()||b.answer.length>3000)return result({},422)
  const bot=await read('bot')
  if(!valid(bot))return result({},503)
  const item=await inbox('claim',{id:b.id,answer:b.answer.trim()})
  if(!item.ok||!item.chat||!item.key)return result({},409)
  let sent
  try{
   sent=await tg(bot.token,'sendMessage',{chat_id:item.chat,text:name+' · '+(item.lang==='en'?'Reply':'Ответ')+' #'+b.id+'\n\n'+b.answer.trim(),link_preview_options:{is_disabled:true}})
  }catch{
   // Ambiguous timeouts must not trigger an automatic second delivery.
   return result({uncertain:true},502)
  }
  if(!sent?.message_id)return result({uncertain:true},502)
  const done=await inbox('finish',{id:b.id,key:item.key})
  return done.ok?result({ok:true}):result({uncertain:true},502)
 }catch{return result({},503)}
}
function valid(bot:Record<string,string>){
 return bot.username?.toLowerCase()===expected.toLowerCase()&&!!bot.token&&!!bot.secret&&bot.url===hookUrl&&bot.active==='1'
}
export async function publicState(){
 let active=false
 try{active=valid(await read('bot'))}catch{}
 return Response.json({active},{headers:{'Cache-Control':'public, max-age=45','Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'}})
}
const prompts=['Отправьте вопрос ответом на это сообщение. Не указывайте платёжные данные, пароли, документы или сведения о здоровье.','Reply to this message with your question. Do not include payment details, passwords, identity documents or health information.']
export async function telegram(r:Request){
 try{
  const secret=r.headers.get('x-telegram-bot-api-secret-token')
  if(!secret)return new Response(null,{status:403})
  const bot=await read('bot')
  if(!valid(bot)||bot.secret!==secret)return new Response(null,{status:403})
  type Sender={id:number;language_code?:string}
  type Message={chat:{type:string;id:number};from:Sender;text:string;date:number;message_id:number;reply_to_message?:Message}
  const u=await r.json() as {update_id:number;message:Message;callback_query?:{from:Sender;message:Message;id:string;data:string}}
  const cb=u.callback_query,m=cb?.message||u.message,chat=m?.chat
  const ok=()=>new Response('ok')
  if(!Number.isSafeInteger(u.update_id)||chat?.type!=='private'||!Number.isSafeInteger(chat.id)||(cb?.from||m.from)?.id!==chat.id)return ok()
  const en=(cb?.from||m.from).language_code==='en'
  const tr=(a:string,b:string)=>en?b:a
  const docs=web+(en?'/en':'')+'/dokumenty/'
  const mini=home+(en?'/en/mini':'/mini')
  const account=home+(en?'/en/kabinet':'/kabinet')
  const send=(text:string,reply_markup?:object)=>tg(bot.token,'sendMessage',{chat_id:chat.id,text,reply_markup,link_preview_options:{is_disabled:true}})
  const help={text:tr('Поддержка','Support'),callback_data:'support'}
  const menu={inline_keyboard:[
   [{text:tr('Программы','Programmes'),web_app:{url:mini}},{text:tr('Кабинет','Account'),url:account}],
   [{text:tr('Предложить постановку','Propose a production'),url:account+'#proposal'}],
   [help,{text:tr('Правила бота','Bot terms'),url:docs+'bot/'}]
  ]}
  const email=tr('Напишите в поддержку по адресу ','Email our team at ')+'aelita.production@yandex.ru'
  const topic=tr('В теме укажите «'+name+'».','Include “Katya Abdulova” in the subject.')
  const fallback=async()=>send(email+'\n'+topic,{inline_keyboard:[[{text:tr('Открыть контакты','Contact us'),url:web+'/#contact'}]]})
  if(cb)await tg(bot.token,'answerCallbackQuery',{callback_query_id:cb.id}).catch(()=>{})
  const text=String(m.text||'').trim()
  const cmd=cb?cb.data:text.split(/[ @]/)[0]
  if(cmd==='support'||cmd==='/support'||text==='/start support'){
   if(!enabled())await fallback()
   else await send(tr('Для ответа организатор получит номер чата, дату и текст обращения. Согласие действует для одного вопроса. Почта без подтверждения в боте — ','To reply, the organiser needs your chat ID, date and message. Consent applies to one question. To contact us without using the bot, email ')+'aelita.production@yandex.ru',{inline_keyboard:[[{text:tr('Текст согласия','Read consent'),url:docs+'soglasie/#telegram'}],[{text:tr('Даю согласие на обработку данных','I consent to data processing'),callback_data:'consent:'+rev}],[{text:tr('Отмена','Cancel'),callback_data:'cancel'}]]})
  }else if(cb){
   if(cmd==='consent:'+rev&&enabled())await send(prompts[+en],{force_reply:true,selective:true,input_field_placeholder:tr('Ваш вопрос','Your question')})
   else await send(tr('Обращение не отправлено.','No question was sent.'),menu)
  }else if(!text.startsWith('/')&&m.reply_to_message?.from?.id===Number(bot.token.split(':')[0])&&prompts.includes(m.reply_to_message.text)&&m.date>=m.reply_to_message.date&&m.date-m.reply_to_message.date<1800){
   if(!enabled())await fallback()
   else if(!text||text.length>2500)await send(tr('Только текст до 2500 знаков. Отправьте /support, чтобы начать заново.','Text only, up to 2,500 characters. Use /support to start again.'))
   else{
    let answer
    try{answer=await inbox('create',{id:'t'+u.update_id,chat:String(chat.id),text,lang:en?'en':'ru',prompt:String(m.reply_to_message.message_id),consent:rev})}
    catch{await fallback();return ok()}
    if(answer.ok&&answer.id)await send(tr('Вопрос получен. Ответ придёт в этот чат. Номер ','Question received. We will reply in this chat. Reference ')+'#'+answer.id)
    else await send(tr('Пожалуйста, начните новое обращение командой /support.','Please start a new request with /support.'))
   }
  }else{
   const copy=tr(bio,'Director of IOV, curator of the Tochka Curie festival and co-founder of AELITA PRODUCTION.')+'\n\n'+tr(intro,'Individual meetings, business talks and mastermind groups.')
   const msg=cmd==='/programs'?tr(intro+' Стоимость по договорённости.','Individual meetings, business talks and mastermind groups. Fees by arrangement.'):cmd==='/stage'?tr('Режиссура спектакля, работа с пьесой и труппой. Расскажите о театре, замысле и сроках в личном кабинете.','Tell us about the theatre, idea and dates in your account.'):cmd==='/about'||cmd==='/start'?copy:cmd==='/privacy'?docs+'politika/':tr('Вопрос не передан организатору. Нажмите «Поддержка», чтобы связаться с командой.','Your message has not been forwarded. Choose Support to contact the team.')
   await send(tr(name,'Katya Abdulova')+'\n\n'+msg+'\n\n'+tr(credit,'Supported by AELITA PRODUCTION'),menu)
  }
  return ok()
 }catch{return new Response(null,{status:503})}
}
