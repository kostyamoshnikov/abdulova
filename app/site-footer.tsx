import { company } from "@/lib/site-documents";

const publicationYear = 2026;

export function Footer() {
  return (
    <footer className="site-footer wrap">
      <div className="footer-columns">
        <div className="footer-contact">
          <a className="wordmark" href="/" aria-label="Катя Абдулова, главная"><span>Катя</span><span>Абдулова</span></a>
          <p>Продюсер · режиссёр · куратор</p>
          <a href={`mailto:${company.email}`}>{company.email}</a>
          <a href="https://t.me/katya_abdulova">Telegram Кати Абдуловой</a>
        </div>
        <nav className="footer-column" aria-label="Разделы сайта">
          <a href="/kabinet">Программы и кабинет</a>
          <h2>Разделы</h2>
          <a href="/#about">Обо мне</a>
          <a href="/#projects">Проекты</a>
          <a href="/#afisha">Афиша</a>
          <a href="/#contact">Контакты</a>
        </nav>
        <nav className="footer-column" aria-label="Документы">
          <h2>Документы</h2>
          <a href="/dokumenty">Все документы</a>
          <a href="/dokumenty/politika">Персональные данные</a>
          <a href="/dokumenty/soglasie">Согласие на обработку</a>
          <a href="/dokumenty/cookies" data-cookie-settings>Настройки cookies</a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {publicationYear} Катя Абдулова</span>
        <a className="footer-developer" href={company.url}>При поддержке <strong>АЭЛИТА ПРОДАКШЕН</strong></a>
        <p className="site-credit">Разработка — <a href="https://orgculture.ru/" target="_blank" rel="noopener noreferrer">Организованная Культурность</a></p>
        <a href="/admin">Вход владельца</a>
      </div>
    </footer>
  );
}

export function CookieNotice() {
  return (
    <aside className="cookie-notice" aria-labelledby="cookie-notice-title" data-cookie-notice hidden>
      <div>
        <h2 id="cookie-notice-title">Cookies и технические данные</h2>
        <p>Сайт запоминает закрытие уведомления в браузере. Подробнее в <a href="/dokumenty/cookies">политике cookies</a>.</p>
      </div>
      <button className="outline-link" data-cookie-dismiss type="button">Понятно</button>
    </aside>
  );
}
