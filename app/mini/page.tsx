import SiteLink from "next/link";
import '../kabinet/cabinet.css'
export const metadata={title:'Катя Абдулова · Программы и проекты'}
export default function Mini(){
 return <main className="pcab mini-practice">
 <div className="pc-row"><SiteLink prefetch={false} href="/">Катя Абдулова</SiteLink><SiteLink prefetch={false} href="/kabinet">Кабинет</SiteLink></div>
 <img src="/images/katya-portrait.jpg" alt="Катя Абдулова" style={{width:'100%',height:'37svh',objectFit:'cover',objectPosition:'50% 35%',marginTop:20}}/>
 <h1 style={{marginTop:18}}>Катя Абдулова</h1>
 <p>Режиссёр «ИОВ:материал», куратор фестиваля «Точка Кюри», сооснователь и продюсер АЭЛИТА ПРОДАКШЕН.</p><SiteLink prefetch={false} href="/#projects">Избранные проекты</SiteLink>
 <article><h2>Программы</h2><p>Личные встречи, бизнес-лекции и мастермайнды.</p><p>Цена по договорённости</p><SiteLink prefetch={false} className="pc-primary" href="/kabinet">Личный кабинет</SiteLink></article>
 <article><h2>Постановка спектакля</h2><p>Режиссура спектакля, работа с пьесой и труппой.</p><SiteLink prefetch={false} href="/kabinet#proposal">Предложить постановку</SiteLink></article>
 <div className="pc-legal">При поддержке <a href="https://aelita-production.ru/">АЭЛИТА ПРОДАКШЕН</a></div><footer className="pc-legal" data-orgculture-credit>Разработка — <a href="https://orgculture.ru/" target="_blank" rel="noopener noreferrer">Организованная Культурность</a></footer></main>
}
