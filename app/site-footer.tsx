import SiteLink from "next/link";
import { company } from "@/lib/site-documents";

const publicationYear = 2026;

export function Footer() {
  return (
    <footer className="site-footer wrap">
      <div className="footer-columns">
        <div className="footer-contact">
          <SiteLink prefetch={false} className="wordmark" href="/" aria-label="Катя Абдулова, главная"><span>Катя</span><span>Абдулова</span></SiteLink>
          <p>Продюсер · режиссёр · куратор</p>
          <a href={`mailto:${company.email}`}>{company.email}</a>
          <a href="https://t.me/katya_abdulova">Telegram Кати Абдуловой</a>
        </div>
        <nav className="footer-column" aria-label="Разделы сайта">
          <SiteLink prefetch={false} href="/kabinet">Программы и кабинет</SiteLink>
          <h2>Разделы</h2>
          <SiteLink prefetch={false} href="/#about">Обо мне</SiteLink>
          <SiteLink prefetch={false} href="/#projects">Проекты</SiteLink>
          <SiteLink prefetch={false} href="/#afisha">Афиша</SiteLink>
          <SiteLink prefetch={false} href="/#contact">Контакты</SiteLink>
        </nav>
        <nav className="footer-column" aria-label="Документы">
          <h2>Документы</h2>
          <SiteLink prefetch={false} href="/dokumenty">Все документы</SiteLink>
          <SiteLink prefetch={false} href="/dokumenty/politika">Персональные данные</SiteLink>
          <SiteLink prefetch={false} href="/dokumenty/soglasie">Согласие на обработку</SiteLink>
          <SiteLink prefetch={false} href="/dokumenty/cookies" data-cookie-settings>Настройки cookies</SiteLink>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {publicationYear} Катя Абдулова</span>
        <a className="footer-developer" href={company.url}>При поддержке <strong>АЭЛИТА ПРОДАКШЕН</strong></a>
        <p className="site-credit">Разработка — <a href="https://orgculture.ru/" target="_blank" rel="noopener noreferrer">Организованная Культурность</a></p>
        <SiteLink prefetch={false} href="/admin">Вход владельца</SiteLink>
      </div>
    </footer>
  );
}

export function CookieNotice() {
  return (
    <aside className="cookie-notice" aria-labelledby="cookie-notice-title" data-cookie-notice hidden>
      <div>
        <h2 id="cookie-notice-title">Cookies и технические данные</h2>
        <p>Сайт запоминает закрытие уведомления в браузере. Подробнее в <SiteLink prefetch={false} href="/dokumenty/cookies">политике cookies</SiteLink>.</p>
      </div>
      <button className="outline-link" data-cookie-dismiss type="button">Понятно</button>
    </aside>
  );
}
