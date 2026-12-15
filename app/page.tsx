import { CinemaFeature } from "./cinema-feature";
import { ContactForm } from "./contact-form";
import { Header, Footer } from "./navigation";
import { upcoming } from "@/lib/katya-server";
import { photos, projects, moscowDate } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ event?: string; topic?: string }> }) {
  const [parameters, schedule] = await Promise.all([searchParams, upcoming()]);
  const events = schedule.regular ?? [];
  const selectedEvent = events.find((event) => event.id === parameters.event)?.id ?? "";
  const initialTopic = selectedEvent ? "event" : parameters.topic === "speaking" ? "speaking" : "project";

  const agenda = (
    <section id="afisha" aria-label="Афиша" className={schedule.film ? "agenda cinema-agenda" : "agenda"}>
      <div className="wrap">
        {schedule.film
          ? <CinemaFeature event={schedule.film} now={schedule.now} />
          : <div className="section-head"><h2>Афиша</h2></div>}
        {events.length ? <div className="agenda-list">
          {events.map((event) => <article className="event" key={event.id}>
            <div><p className="eyebrow">{moscowDate(event.startsAt)} · МСК</p>
            <h3>{event.title}</h3><p className="event-place">{event.location}</p><p>{event.description}</p></div>
            <a className="outline-link" href={"/?event=" + encodeURIComponent(event.id) + "#contact"}>Подать заявку</a>
          </article>)}
        </div> : !schedule.film && <p className="agenda-empty">{schedule.regular === null ? "Афиша временно недоступна." : "Ближайшие даты пока не объявлены."}</p>}
      </div>
    </section>
  );

  return (
    <>
      <a className="skip" href="#content">К содержанию</a>
      <Header />
      <main id="content">
        <section className="hero" aria-labelledby="title">
          <div className="hero-heading wrap">
            <h1 id="title">Катя Абдулова</h1>
            <ul className="disciplines" aria-label="Темы работы">
              <li>Искусство</li><li>Технологии</li><li>Люди</li><li>Территории</li>
            </ul>
          </div>
          <div className="stage">
            <figure className="stage-image">
              <img src={photos.stage} alt="Катя Абдулова на затемнённой сцене в круге света" width="1049" height="1500" fetchPriority="high" />
            </figure>
          </div>
          <div className="hero-footer wrap">
            <p className="statement"><span>Создаю миры,</span> в которых искусство, технологии и человек встречаются по-настоящему.</p>
            <div className="hero-actions">
              <a className="outline-link" href="#about">Обо мне</a>
              <a className="button" href="#projects">Проекты</a>
              <a className="outline-link" href="#speaking">Выступления</a>
            </div>
          </div>
        </section>

        {schedule.film && agenda}

        <section className="about wrap" id="about">
          <figure className="about-photo"><img src={photos.portrait} alt="Портрет Кати Абдуловой" loading="lazy" /></figure>
          <div className="about-copy">
            <h2>Обо мне</h2>
            <p className="large-copy">Я Катя Абдулова. Сооснователь и продюсер АЭЛИТА ПРОДАКШЕН, режиссёр «ИОВ:материал» и куратор фестиваля «Точка Кюри».</p>
            <p>Работаю с театром, кино и выставками. В кураторских проектах меня интересует связь искусства с городом, а в «Археологии человеческого» я исследую тело и человеческий опыт через фотографию.</p>
            <a className="text-link" href="https://aelita-production.ru/katya-abdulova/">Читать биографию</a>
          </div>
        </section>

        <section id="projects" className="projects wrap">
          <div className="section-head"><h2>Проекты</h2><p>Режиссура, кураторство и продюсирование</p></div>
          <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.slug}>
              <a className="project-link" href={"/proekty/" + project.slug}>
                {project.image ? <div className="project-image"><img src={project.image} alt={project.imageAlt} loading="lazy" /></div>
                  : <div className="project-image project-type" aria-hidden="true"><span>ИОВ</span><span>материал</span></div>}
                <div className="project-copy">
                  <p className="eyebrow">{project.kind}</p>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>
              </a>
            </article>
          ))}
          </div>
        </section>

        <section id="speaking" className="speaking wrap">
          <div className="section-head"><h2>Мышление</h2></div>
          <article className="speaking-card">
            <div><h3>Ландшафты реальности</h3><p>Лекция о режиссуре, системном мышлении и пространстве как месте встречи.</p><a className="text-link" href="https://aelita-production.ru/lecture-landshafty-realnosti/">О лекции</a></div>
            <div><h3>Разговоры о кино</h3><p>Встречи вокруг фильмов и обсуждение того, как они устроены.</p><a className="text-link" href="https://aelita-production.ru/razgovory-o-kino/">О проекте</a></div>
          </article>
        </section>

        {!schedule.film && agenda}

        <section id="contact" className="contact">
          <div className="wrap contact-grid">
            <div>
              <h2>Контакты</h2>
              <p className="large-copy">Для предложений о проектах, выступлениях и сотрудничестве.</p>
              <div className="contact-links"><a href="/kabinet#proposal" style={{display:"block",textDecoration:"underline",fontSize:"1rem",marginBlock:"14px"}}>Предложить постановку спектакля</a>
                <a href="mailto:aelita.production@yandex.ru">aelita.production@yandex.ru</a>
                <a href="https://t.me/aelita_production">Telegram АЭЛИТЫ</a>
              </div>
            </div>
            <ContactForm events={events.map(({ id, title }) => ({ id, title }))} selectedEvent={selectedEvent} initialTopic={initialTopic} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
