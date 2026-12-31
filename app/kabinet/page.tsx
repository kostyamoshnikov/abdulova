import SiteLink from "next/link";
import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from '../chatgpt-auth'
import Cabinet from './Cabinet'
import {katyaAdmin} from '@/lib/katya-server'
import './cabinet.css'
export const dynamic='force-dynamic'
export const metadata={title:'Программы и личный кабинет · Катя Абдулова',robots:{index:false,follow:false}}
export default async function Page({searchParams}:{searchParams:Promise<{view?:string}>}){
 const u=await getChatGPTUser()
 const owner=!!u&&await katyaAdmin()
 const visitor=owner&&(await searchParams).view==='visitor'
 return <main className="pcab">
 <div className="pc-row"><SiteLink prefetch={false} href="/">Катя Абдулова</SiteLink>{u&&<a target="_top" href={chatGPTSignOutPath('/kabinet')}>Выйти</a>}</div>
 <h1>{owner&&!visitor?'Программы и заявки':'Личный кабинет'}</h1>
 {owner&&<nav className="pc-switch" aria-label="Режим кабинета">
   <SiteLink prefetch={false} aria-current={!visitor?'page':undefined} href="/kabinet?view=manager">Управление</SiteLink>
   <SiteLink prefetch={false} aria-current={visitor?'page':undefined} href="/kabinet?view=visitor">Как посетитель</SiteLink>
 </nav>}
 {visitor&&<p className="pc-view-note">Вы видите свои заявки. Изменения сохраняются на рабочем сайте.</p>}
 {u?<Cabinet key={visitor?'visitor':'account'} email={u.email} visitor={visitor}/>:<>
 <p className="pc-lead">Личные встречи, бизнес-лекции и мастермайнды.</p><h2>Предложить постановку спектакля</h2><p>Режиссура спектакля, работа с пьесой и труппой. В кабинете можно отправить предложение и получить ответ.</p><p>Цена по договорённости. Войдите, чтобы выбрать программу, оставить заявку и увидеть согласованную стоимость.</p>
 <a className="pc-primary" href={chatGPTSignInPath('/kabinet')} target="_top">Войти через ChatGPT</a> <a href={chatGPTSignInPath('/kabinet#proposal')} target="_top">Войти для предложения постановки</a> <p>Если вход не открывается, <SiteLink prefetch={false} href="/#contact">оставьте заявку на сайте</SiteLink> или <a href="mailto:aelita.production@yandex.ru">напишите на почту</a>.</p>
 </>}
 <div className="pc-legal">При поддержке <a href="https://aelita-production.ru/">АЭЛИТА ПРОДАКШЕН</a><br/>Организатор и получатель оплаты — ООО «АЭЛИТА ПРОДАКШЕН» · ИНН 4000027320<br/><SiteLink prefetch={false} href="/">Вернуться на сайт</SiteLink></div>
 <footer className="pc-legal" data-orgculture-credit>Разработка — <a href="https://orgculture.ru/" target="_blank" rel="noopener noreferrer">Организованная Культурность</a></footer></main>
}
