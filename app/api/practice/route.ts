import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '@/app/chatgpt-auth'
import {katyaAdmin as owner} from '@/lib/katya-server'
export const dynamic='force-dynamic'
const brand='Катя Абдулова',site='abdulova',origin='https://katya-abdulova.ru'
const out=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Cookie'}})
const fail=(error:string,status=400)=>out({error},status)
import {read} from '@/app/practice-connections'
const settings=()=>read('pay')
async function ready(){
 const s=await settings()
 return !!(s.YOOKASSA_SHOP_ID && s.YOOKASSA_SECRET_KEY?.startsWith('live_') && /^([1-9]|1[0-2])$/.test(s.YOOKASSA_VAT_CODE) && s.YOOKASSA_LIVE_SITE===site)
}
type Order={id:string;uid:string;email:string;status:string;amount:number;invoice:string;attempt:string;updated:number;title:string}
// A visitor preview can only reduce the privileges of an authenticated user.
async function manages(req:Request) {
 return new URL(req.url).searchParams.get('view')!=='visitor' && !!await owner()
}
export async function GET(req:Request){
 const u=await getChatGPTUser()
 if(!u)return fail('Войдите в кабинет',401)
 const admin=await manages(req)
 const programs=await env.DB!.prepare(`SELECT p.id,title,schedule,capacity,active,
 CASE WHEN ?=1 OR EXISTS(SELECT 1 FROM practice_orders WHERE program=p.id AND uid=? AND status='paid') THEN materials ELSE '' END AS materials,
 capacity-(SELECT COUNT(*) FROM practice_orders WHERE program=p.id AND status IN ('offer','processing','paid')) AS free
 FROM practice_programs p WHERE ?=1 OR active=1 OR EXISTS(SELECT 1 FROM practice_orders WHERE program=p.id AND uid=?) ORDER BY created DESC`).bind(+admin,u.userId,+admin,u.userId).all()
 const orders=await env.DB!.prepare('SELECT id,program,email,status,amount FROM practice_orders WHERE ?=1 OR uid=? ORDER BY created DESC').bind(+admin,u.userId).all()
 const briefs=await env.DB!.prepare('SELECT id,email,topic,message,reply FROM practice_briefs WHERE ?=1 OR uid=? ORDER BY created DESC').bind(+admin,u.userId).all()
 return out({admin,briefs:briefs.results,programs:programs.results,orders:orders.results,ready:await ready()})
}
async function gateway(o:Order,create:boolean){
 const s=await settings(),amount={currency:'RUB',value:(o.amount/100).toFixed(2)}
 const description=(brand+' · '+o.title).slice(0,120)
 const headers:Record<string,string>={Authorization:'Basic '+btoa(s.YOOKASSA_SHOP_ID+':'+s.YOOKASSA_SECRET_KEY)}
 if(create){headers['Idempotence-Key']=o.attempt;headers['Content-Type']='application/json'}
 const res=await fetch('https://api.yookassa.ru/v3/payments'+(create?'':'/'+encodeURIComponent(o.invoice)),{headers,method:create?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(11000),body:create?JSON.stringify({
  amount,capture:true,description,metadata:{site,order:o.id,attempt:o.attempt},
  confirmation:{type:'redirect',return_url:origin+'/kabinet?order='+o.id},
  receipt:{customer:{email:o.email},items:[{description,quantity:'1.00',amount,vat_code:Number(s.YOOKASSA_VAT_CODE),payment_subject:'service',payment_mode:'full_prepayment'}]}
 }):undefined})
 if(!res.ok)throw Error('gateway')
 const p=await res.json() as {id:string;test:boolean;status:string;paid:boolean;metadata?:{site:string;order:string;attempt:string};amount?:{currency:string;value:string};recipient?:{account_id:string};confirmation?:{confirmation_url:string}}
 if(!p.id||p.test!==false||(!create&&p.id!==o.invoice)||p.metadata?.site!==site||p.metadata?.order!==o.id||p.metadata?.attempt!==o.attempt||p.amount?.currency!=='RUB'||p.amount?.value!==amount.value||String(p.recipient?.account_id)!==s.YOOKASSA_SHOP_ID)throw Error('mismatch')
 return p
}
async function payment(o:Order,checkout:boolean){
 if(!(await ready()))return fail('Оплата пока не подключена.',503)
 const db=env.DB!
 if(o.status==='paid')return out({paid:true})
 if(o.status!=='processing')return fail('Сначала подтвердите стоимость.')
 if(!o.invoice&&(!checkout||Date.now()-o.updated>20*3600000))return fail('Нужна сверка платежа в ЮKassa. Обратитесь к организатору.',409)
 const p=await gateway(o,!o.invoice)
 const status=p.status==='succeeded'&&p.paid===true?'paid':p.status==='canceled'?'offer':'processing'
 const result=await db.prepare("UPDATE practice_orders SET status=?,invoice=? WHERE id=? AND status='processing' AND attempt=? AND (invoice IS NULL OR invoice=?)").bind(status,status==='offer'?null:p.id,o.id,o.attempt,p.id).run()
 if(!result.meta.changes)return fail('Обновите кабинет.',409)
 if(status==='offer')return out({notice:'Платёж отменён. Можно повторить оплату.'})
 if(checkout&&status==='processing'&&p.confirmation?.confirmation_url){
  const url=new URL(p.confirmation.confirmation_url)
  if(url.protocol==='https:'&&['yookassa.ru','yoomoney.ru'].some(d=>url.hostname===d||url.hostname.endsWith('.'+d)))return out({url:url.href})
 }
 return out({paid:status==='paid',notice:status==='paid'?'Оплата подтверждена':'Ожидаем подтверждения ЮKassa.'})
}
export async function POST(req:Request){
 try{
 const db=env.DB!
 const query='SELECT o.*,p.title FROM practice_orders o JOIN practice_programs p ON p.id=o.program WHERE o.id=?'
 if(req.headers.get('x-practice')!=='1'||req.headers.get('origin')!==new URL(req.url).origin)return fail('Нет доступа',403)
 const u=await getChatGPTUser()
 if(!u)return fail('Войдите в кабинет',401)
 const admin=await manages(req)
 const b=await req.json() as Record<string,unknown>
 const id=String(b.id||''),now=Date.now(),a=b.action
 const changed=async(sql:string,...args:(string|number)[])=>{
  const r=await db.prepare(sql).bind(...args).run()
  return r.meta.changes?out({ok:true}):fail('Данные изменились или мест больше нет. Обновите кабинет.',409)
 }
 if(a==='brief'){
  const topic=String(b.topic||'').trim(),message=String(b.message||'').trim()
  if(!topic||topic.length>120||!message||message.length>4000)return fail('Заполните тему и сообщение.')
  return await changed("INSERT INTO practice_briefs (id,uid,email,topic,message,reply,created) SELECT ?,?,?,?,?,'',? WHERE (SELECT COUNT(*) FROM practice_briefs WHERE uid=? AND created>?)<10",crypto.randomUUID(),u.userId,u.email,topic,message,now,u.userId,now-86400000)
 }
 if(a==='reply'&&admin&&typeof b.reply==='string'&&b.reply.trim()&&b.reply.length<=4000)return await changed('UPDATE practice_briefs SET reply=? WHERE id=?',b.reply.trim(),id)
 if(a==='apply')return await changed(`INSERT INTO practice_orders(id,program,uid,email,status,created,updated)
 SELECT ?,id,?,?,'request',?,? FROM practice_programs p WHERE p.id=? AND active=1
 AND NOT EXISTS(SELECT 1 FROM practice_orders WHERE uid=? AND program=p.id AND status!='closed')
 AND capacity>(SELECT COUNT(*) FROM practice_orders WHERE program=p.id AND status IN ('offer','processing','paid'))`,crypto.randomUUID(),u.userId,u.email,now,now,id,u.userId)
 if(a==='pay'||a==='check'){
  if(!(await ready()))return fail('Приём платежей пока закрыт.',503)
  if(a==='pay')await db.prepare("UPDATE practice_orders SET status='processing',attempt=?,updated=? WHERE id=? AND uid=? AND status='offer' AND amount=?").bind(crypto.randomUUID(),now,id,u.userId,b.amount).run()
  const o=await db.prepare(query).bind(id).first<Order>()
  if(!o||(u.userId!==o.uid&&!(a==='check'&&admin)))return fail('Нет доступа',403)
  return await payment(o,a==='pay')
 }
 if(a==='close')return await changed("UPDATE practice_orders SET status='closed',updated=? WHERE id=? AND (uid=? OR ?=1) AND status IN ('request','offer')",now,id,u.userId,+admin)
 if(!admin)return fail('Нет доступа',403)
 if(a==='save'){
  const title=String(b.title||'').trim(),schedule=String(b.schedule||'').trim(),materials=String(b.materials||'').trim(),n=Number(b.capacity)
  if(!title||title.length>100||!schedule||schedule.length>2500||materials.length>6000||!Number.isInteger(n)||n<1||n>500)return fail('Проверьте название, расписание и количество мест.')
  if(id)return await changed('UPDATE practice_programs SET materials=? WHERE id=?',materials,id)
  return await changed('INSERT INTO practice_programs (id,title,schedule,materials,capacity,active,created) VALUES(?,?,?,?,?,1,?)',crypto.randomUUID(),title,schedule,materials,n,now)
 }
 if(a==='toggle')return await changed('UPDATE practice_programs SET active=1-active WHERE id=?',id)
 if(a==='offer'){
  if(typeof b.amount!=='number'||!Number.isSafeInteger(b.amount)||b.amount<100||b.amount>99999999)return fail('Проверьте цену.')
  return await changed(`UPDATE practice_orders SET status='offer', amount=?,updated=? WHERE id=? AND status='request' AND
  (SELECT capacity FROM practice_programs WHERE id=practice_orders.program)>(SELECT COUNT(*) FROM practice_orders o WHERE o.program=practice_orders.program AND o.status IN ('offer','processing','paid'))`,b.amount,now,id)
 }
 return fail('Неизвестное действие')
 }catch{return fail('Не удалось подтвердить действие. Обновите кабинет и проверьте статус.',503)}
}
