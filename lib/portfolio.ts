const photoBase = "/images/";

export const photos = {
  stage: photoBase + "katya-stage.webp",
  portrait: photoBase + "katya-portrait.jpg",
};

type Project = {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  detail: string;
  image?: string;
  imageAlt?: string;
  link: string;
};

export const projects: Project[] = [
  {
    slug: "iov",
    title: "ИОВ:материал",
    kind: "Режиссура",
    summary: "Современная мистерия и дебют Кати в театральной режиссуре.",
    detail: "«ИОВ:материал» — современная мистерия. Это первая театральная постановка Кати Абдуловой в качестве режиссёра.",
    link: "https://aelita-production.ru/iov/",
  },
  {
    slug: "tochka-kyuri",
    title: "Точка Кюри",
    kind: "Кураторство",
    summary: "Фестиваль современного искусства в промышленном городе. Спектакли, выставки и деловая программа.",
    detail: "В программе фестиваля соединяются сценическое и выставочное искусство и профессиональный разговор о том, как культурные проекты работают с территорией.",
    image: photoBase + "tochka-curie.jpg",
    imageAlt: "Обложка фестиваля «Точка Кюри»",
    link: "https://aelita-production.ru/tochkacuire/",
  },
  {
    slug: "aelita",
    title: "АЭЛИТА ПРОДАКШЕН",
    kind: "Продюсирование",
    summary: "Независимая компания. Театральные проекты, продюсирование и гастроли.",
    detail: "Катя — сооснователь и продюсер АЭЛИТА ПРОДАКШЕН. Компания создаёт спектакли, работает с междисциплинарными проектами и организует гастроли.",
    image: photoBase + "aelita-scene.jpg",
    imageAlt: "Сцена из спектакля «Сюжеты. О земном и небесном»",
    link: "https://aelita-production.ru/about/",
  },
];

export const topics = {
  project: "Предложение о проекте",
  speaking: "Лекция или выступление",
  event: "Заявка на событие",
} as const;

export const statuses = {
  new: "Новая",
  active: "В работе",
  closed: "Закрыта",
} as const;

export function moscowDate(timestamp: number) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Moscow",
  }).format(timestamp);
}
