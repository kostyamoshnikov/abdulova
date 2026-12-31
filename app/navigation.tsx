import SiteLink from "next/link";
import { MobileNavigation } from "./mobile-navigation";

const sections = [
  { href: "/#about", label: "Обо мне" },
  { href: "/#projects", label: "Проекты" },
  { href: "/#speaking", label: "Мышление" },
  { href: "/kabinet", label: "Кабинет" },
  { href: "/#contact", label: "Контакты" },
];

function Wordmark() {
  return <SiteLink prefetch={false} className="wordmark" href="/" aria-label="Катя Абдулова, главная"><span>Катя</span><span>Абдулова</span></SiteLink>;
}

export function Header() {
  return (
    <header className="masthead wrap">
      <div className="masthead-identity">
        <Wordmark />
        <p className="occupations"><span>Продюсер</span><span>Режиссёр</span><span>Куратор</span></p>
      </div>
      <nav className="primary-nav" aria-label="Разделы сайта">
        {sections.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <MobileNavigation sections={sections} />
    </header>
  );
}

export { Footer } from "./site-footer";
