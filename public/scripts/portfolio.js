(() => {
  // katya-site/lib/portfolio.ts
  var photoBase = "/images/";
  var photos = {
    stage: photoBase + "katya-stage.webp",
    portrait: photoBase + "katya-portrait.jpg"
  };
  var projects = [
    {
      slug: "iov",
      title: "ИОВ:материал",
      kind: "Режиссура",
      summary: "Современная мистерия и дебют Кати в театральной режиссуре.",
      detail: "«ИОВ:материал» — современная мистерия. Это первая театральная постановка Кати Абдуловой в качестве режиссёра.",
      link: "https://aelita-production.ru/iov/"
    },
    {
      slug: "tochka-kyuri",
      title: "Точка Кюри",
      kind: "Кураторство",
      summary: "Фестиваль современного искусства в промышленном городе. Спектакли, выставки и деловая программа.",
      detail: "В программе фестиваля соединяются сценическое и выставочное искусство и профессиональный разговор о том, как культурные проекты работают с территорией.",
      image: photoBase + "tochka-curie.jpg",
      imageAlt: "Обложка фестиваля «Точка Кюри»",
      link: "https://aelita-production.ru/tochkacuire/"
    },
    {
      slug: "aelita",
      title: "АЭЛИТА ПРОДАКШЕН",
      kind: "Продюсирование",
      summary: "Независимая компания. Театральные проекты, продюсирование и гастроли.",
      detail: "Катя — сооснователь и продюсер АЭЛИТА ПРОДАКШЕН. Компания создаёт спектакли, работает с междисциплинарными проектами и организует гастроли.",
      image: photoBase + "aelita-scene.jpg",
      imageAlt: "Сцена из спектакля «Сюжеты. О земном и небесном»",
      link: "https://aelita-production.ru/about/"
    }
  ];
  function moscowDate(timestamp, en2 = false) {
    return new Intl.DateTimeFormat(en2 ? "en-GB" : "ru-RU", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Europe/Moscow"
    }).format(timestamp);
  }

  // katya-site/lib/portfolio-en.ts
  var photoBase2 = "/images/";
  var projects2 = [
    {
      slug: "iov",
      title: "IOV: Material",
      kind: "Directing",
      summary: "A contemporary mystery play and Katya’s debut as a theatre director.",
      detail: "“IOV: Material” is a contemporary mystery play. It marks Katya Abdulova’s debut as a theatre director.",
      link: "https://aelita-production.ru/en/iov/"
    },
    {
      slug: "tochka-kyuri",
      title: "Tochka Cuire",
      kind: "Curating",
      summary: "A contemporary arts festival in an industrial city, with performances, exhibitions and a business programme.",
      detail: "The festival brings together live performance, exhibitions and a professional discussion of how cultural projects engage with the places where they take shape.",
      image: photoBase2 + "tochka-curie.jpg",
      imageAlt: "Cover image for the “Tochka Cuire” festival",
      link: "https://aelita-production.ru/en/tochkacuire/"
    },
    {
      slug: "aelita",
      title: "AELITA PRODUCTION",
      kind: "Producing",
      summary: "An independent theatre company producing shows and organising tours.",
      detail: "Katya is co-founder and producer of AELITA PRODUCTION. The company creates theatre productions, develops interdisciplinary projects and organises tours.",
      image: photoBase2 + "aelita-scene.jpg",
      imageAlt: "A scene from “Stories. Of the Earthly and the Heavenly”",
      link: "https://aelita-production.ru/en/about/"
    }
  ];

  // katya-site/lib/site-fields.ts
  var groups = [{ "id": "intro", "ru": "Первый экран", "en": "Home", "scroll": ".hero", "path": "/" }, { "id": "about", "ru": "Обо мне", "en": "About", "scroll": "#about", "path": "/" }, { "id": "projects", "ru": "Проекты", "en": "Projects", "scroll": "#projects", "path": "/" }, { "id": "ideas", "ru": "Мышление", "en": "Ideas", "scroll": "#speaking", "path": "/" }, { "id": "contacts", "ru": "Контакты", "en": "Contact", "scroll": "#contact", "path": "/" }, { "id": "mini", "ru": "Мини-приложение", "en": "Mini app", "scroll": ".mini-practice", "path": "/mini" }, { "id": "seo", "ru": "Поиск · главная", "en": "Search · home", "scroll": ".hero", "path": "/" }];
  var fields = [
    { "group": "intro", "id": "name", "ru": "Заголовок", "en": "Headline", "selector": "#title", "initial": ["Катя Абдулова", "Katya Abdulova"], "shared": false, "kind": "text", "limit": 65 },
    { "group": "intro", "id": "topic0", "ru": "Тема 1", "en": "Topic 1", "selector": ".disciplines li:nth-child(1)", "initial": ["Искусство", "Art"], "shared": false, "kind": "text", "limit": 24 },
    { "group": "intro", "id": "topic1", "ru": "Тема 2", "en": "Topic 2", "selector": ".disciplines li:nth-child(2)", "initial": ["Технологии", "Technology"], "shared": false, "kind": "text", "limit": 24 },
    { "group": "intro", "id": "topic2", "ru": "Тема 3", "en": "Topic 3", "selector": ".disciplines li:nth-child(3)", "initial": ["Люди", "People"], "shared": false, "kind": "text", "limit": 24 },
    { "group": "intro", "id": "topic3", "ru": "Тема 4", "en": "Topic 4", "selector": ".disciplines li:nth-child(4)", "initial": ["Территории", "Places"], "shared": false, "kind": "text", "limit": 24 },
    { "group": "intro", "id": "lead", "ru": "Начало фразы", "en": "Opening line", "selector": ".statement span", "initial": ["Создаю миры,", "I create worlds"], "shared": false, "kind": "text", "limit": 75 },
    { "group": "intro", "id": "statement", "ru": "Продолжение", "en": "Statement", "selector": ".statement", "initial": ["в которых искусство, технологии и человек встречаются по-настоящему.", "where people, art and technology come together."], "shared": false, "kind": "paragraph", "limit": 300 },
    { "group": "intro", "id": "stage", "ru": "Обложка", "en": "Cover image", "selector": ".stage-image img", "initial": ["/images/katya-stage.webp", "/images/katya-stage.webp"], "shared": true, "kind": "image", "limit": 130 },
    { "group": "intro", "id": "stageAlt", "ru": "Описание фотографии", "en": "Image description", "selector": ".stage-image img", "initial": ["Катя Абдулова на затемнённой сцене в круге света", "Katya Abdulova in a pool of light on a dark stage"], "shared": false, "kind": "alt", "limit": 240 },
    { "group": "about", "id": "bio", "ru": "Кратко", "en": "Introduction", "selector": ".about-copy .large-copy", "initial": ["Я Катя Абдулова. Сооснователь и продюсер АЭЛИТА ПРОДАКШЕН, режиссёр «ИОВ:материал» и куратор фестиваля «Точка Кюри».", "I’m Katya Abdulova, co-founder and producer of AELITA PRODUCTION, director of “IOV: Material” and curator of the “Tochka Cuire” festival."], "shared": false, "kind": "paragraph", "limit": 700 },
    { "group": "about", "id": "about", "ru": "Биография", "en": "Biography", "selector": ".about-copy p:last-of-type", "initial": ["Работаю с театром, кино и выставками. В кураторских проектах меня интересует связь искусства с городом, а в «Археологии человеческого» я исследую тело и человеческий опыт через фотографию.", "I work in theatre, film and exhibitions. As a curator, I’m interested in how art relates to the city. In “Archaeology of the Human”, I use photography to explore the body and human experience."], "shared": false, "kind": "paragraph", "limit": 1800 },
    { "group": "about", "id": "bioAction", "ru": "Текст ссылки", "en": "Link text", "selector": ".about-copy a", "initial": ["Читать биографию", "Read my biography"], "shared": false, "kind": "text", "limit": 130 },
    { "group": "about", "id": "biography", "ru": "Адрес биографии", "en": "Biography URL", "selector": ".about-copy a", "initial": ["https://aelita-production.ru/katya-abdulova/", "https://aelita-production.ru/en/katya-abdulova/"], "shared": false, "kind": "url", "limit": 550 },
    { "group": "about", "id": "portrait", "ru": "Портрет", "en": "Portrait", "selector": ".about-photo img", "initial": ["/images/katya-portrait.jpg", "/images/katya-portrait.jpg"], "shared": true, "kind": "image", "limit": 130 },
    { "group": "about", "id": "portraitAlt", "ru": "Описание портрета", "en": "Portrait description", "selector": ".about-photo img", "initial": ["Портрет Кати Абдуловой", "Portrait of Katya Abdulova"], "shared": false, "kind": "alt", "limit": 240 },
    { "group": "projects", "id": "projectsIntro", "ru": "Подзаголовок", "en": "Subtitle", "selector": "#projects .section-head p", "initial": ["Режиссура, кураторство и продюсирование", "Directing, curating and producing"], "shared": false, "kind": "text", "limit": 130 },
    { "group": "ideas", "id": "lectureTitle", "ru": "Название", "en": "Title", "selector": ".speaking-card > div:nth-child(1) h3", "initial": ["Ландшафты реальности", "Landscapes of Reality"], "shared": false, "kind": "text", "limit": 130 },
    { "group": "ideas", "id": "lectureSummary", "ru": "Текст", "en": "Description", "selector": ".speaking-card > div:nth-child(1) p", "initial": ["Лекция о режиссуре, системном мышлении и пространстве как месте встречи.", "A talk on directing, systems thinking and what makes a space a meeting place."], "shared": false, "kind": "paragraph", "limit": 650 },
    { "group": "ideas", "id": "lectureAction", "ru": "Текст ссылки", "en": "Link text", "selector": ".speaking-card > div:nth-child(1) a", "initial": ["О лекции", "About the talk"], "shared": false, "kind": "text", "limit": 80 },
    { "group": "ideas", "id": "lectureLink", "ru": "Адрес ссылки", "en": "Link URL", "selector": ".speaking-card > div:nth-child(1) a", "initial": ["https://aelita-production.ru/lecture-landshafty-realnosti/", "https://aelita-production.ru/en/lecture-landshafty-realnosti/"], "shared": false, "kind": "url", "limit": 550 },
    { "group": "ideas", "id": "cinemaTitle", "ru": "Название", "en": "Title", "selector": ".speaking-card > div:nth-child(2) h3", "initial": ["Разговоры о кино", "Film Conversations"], "shared": false, "kind": "text", "limit": 130 },
    { "group": "ideas", "id": "cinemaSummary", "ru": "Текст", "en": "Description", "selector": ".speaking-card > div:nth-child(2) p", "initial": ["Встречи вокруг фильмов и обсуждение того, как они устроены.", "We watch films together and talk about how they work."], "shared": false, "kind": "paragraph", "limit": 650 },
    { "group": "ideas", "id": "cinemaAction", "ru": "Текст ссылки", "en": "Link text", "selector": ".speaking-card > div:nth-child(2) a", "initial": ["О проекте", "About the project"], "shared": false, "kind": "text", "limit": 80 },
    { "group": "ideas", "id": "cinemaLink", "ru": "Адрес ссылки", "en": "Link URL", "selector": ".speaking-card > div:nth-child(2) a", "initial": ["https://aelita-production.ru/razgovory-o-kino/", "https://aelita-production.ru/en/razgovory-o-kino/"], "shared": false, "kind": "url", "limit": 550 },
    { "group": "contacts", "id": "invitation", "ru": "Приглашение", "en": "Introduction", "selector": "#contact .large-copy", "initial": ["Для предложений о проектах, выступлениях и сотрудничестве.", "Get in touch about a project, a speaking invitation or a collaboration."], "shared": false, "kind": "paragraph", "limit": 420 },
    { "group": "contacts", "id": "email", "ru": "Почта", "en": "Email", "selector": '.contact-links a[href^="mailto:"], .footer-contact a[href^="mailto:"]', "initial": ["aelita.production@yandex.ru", "aelita.production@yandex.ru"], "shared": true, "kind": "email", "limit": 254 },
    { "group": "contacts", "id": "telegram", "ru": "Telegram · АЭЛИТА", "en": "Telegram · AELITA", "selector": '.contact-links a[href^="https://t.me/"]', "initial": ["https://t.me/aelita_production", "https://t.me/aelita_production"], "shared": true, "kind": "telegram", "limit": 160 },
    { "group": "contacts", "id": "personal", "ru": "Telegram · Катя", "en": "Telegram · Katya", "selector": '.footer-contact a[href^="https://t.me/"]', "initial": ["https://t.me/katya_abdulova", "https://t.me/katya_abdulova"], "shared": true, "kind": "telegram", "limit": 160 },
    { "group": "mini", "id": "miniTitle", "ru": "Заголовок", "en": "Title", "selector": ".mini-practice h1", "initial": ["Катя Абдулова", "Katya Abdulova"], "shared": false, "kind": "text", "limit": 130 },
    { "group": "mini", "id": "miniIntro", "ru": "Введение", "en": "Introduction", "selector": ".mini-practice > p", "initial": ["Режиссёр «ИОВ:материал», куратор фестиваля «Точка Кюри», сооснователь и продюсер АЭЛИТА ПРОДАКШЕН.", "Director of “IOV: Material”, curator of the “Tochka Cuire” festival, co-founder and producer of AELITA PRODUCTION."], "shared": false, "kind": "paragraph", "limit": 600 },
    { "group": "mini", "id": "programs", "ru": "Программы", "en": "Programmes", "selector": ".mini-practice article:first-of-type p:first-of-type", "initial": ["Личные встречи, бизнес-лекции и мастермайнды.", "One-to-one meetings, talks for businesses and mastermind groups."], "shared": false, "kind": "paragraph", "limit": 500 },
    { "group": "mini", "id": "terms", "ru": "Условия", "en": "Terms", "selector": ".mini-practice article:first-of-type p:last-of-type", "initial": ["Цена по договорённости", "Fees by arrangement"], "shared": false, "kind": "text", "limit": 130 },
    { "group": "mini", "id": "production", "ru": "Постановка", "en": "Production", "selector": ".mini-practice article:last-of-type p", "initial": ["Режиссура спектакля, работа с пьесой и труппой.", "Directing a production, working with the script and the cast."], "shared": false, "kind": "paragraph", "limit": 500 },
    { "group": "mini", "id": "miniPhoto", "ru": "Фотография", "en": "Image", "selector": ".mini-practice > img", "initial": ["/images/katya-portrait.jpg", "/images/katya-portrait.jpg"], "shared": true, "kind": "image", "limit": 130 },
    { "group": "seo", "id": "metaTitle", "ru": "Заголовок страницы", "en": "Page title", "selector": "", "initial": ["Катя Абдулова — режиссёр, продюсер и куратор", "Katya Abdulova — director, producer and curator"], "shared": false, "kind": "text", "limit": 105 },
    { "group": "seo", "id": "metaDescription", "ru": "Описание страницы", "en": "Page description", "selector": "", "initial": ["Проекты Кати Абдуловой в театре, кино и современном искусстве. Афиша, лекции и сотрудничество.", "Explore Katya Abdulova’s work in theatre, film and contemporary art. Find upcoming events, talks and ways to collaborate."], "shared": false, "kind": "paragraph", "limit": 320 }
  ];
  var projectProps = [
    ["kind", "Роль", "Role", "text", 60],
    ["title", "Название", "Title", "text", 105],
    ["summary", "Кратко для главной", "Home page summary", "paragraph", 400],
    ["detail", "О проекте", "Project description", "paragraph", 2500],
    ["link", "Страница проекта", "Project URL", "url", 550],
    ["image", "Обложка", "Cover image", "image", 120],
    ["imageAlt", "Описание обложки", "Cover description", "alt", 220]
  ];
  projects.forEach((p, i) => {
    const other = projects2[i];
    groups.splice(3 + i, 0, { id: p.slug, ru: p.title, en: other.title, scroll: ".case-page", path: "/proekty/" + p.slug });
    for (const [prop, ru, en2, kind, limit] of projectProps) {
      fields.push({ group: p.slug, id: p.slug + "_" + prop, ru, en: en2, kind, limit, selector: "", shared: prop === "image", initial: [p[prop] ?? "", other[prop] ?? ""] });
    }
  });
  var stock = ["/images/katya-stage.webp", "/images/katya-portrait.jpg", "/images/tochka-curie.jpg", "/images/aelita-scene.jpg"];
  var uploaded = /^\/api\/photos\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.webp$/;
  var keyFor = (f, en2) => (f.shared ? "both" : en2 ? "en" : "ru") + "." + f.id;
  var valueFor = (f, en2, data) => data[keyFor(f, en2)] ?? f.initial[+en2];
  function content(data, en2) {
    return Object.fromEntries(fields.map((f) => [f.id, valueFor(f, en2, data)]));
  }
  function valid(f, v) {
    if (!v || !v.trim() || v.length > f.limit || /[\u0000-\u0009\u000b-\u001f]/.test(v)) return false;
    if (f.kind === "image") return stock.includes(v) || uploaded.test(v);
    if (f.kind === "email") return /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(v);
    if (f.kind === "telegram") return /^https:\/\/t\.me\/[A-Za-z0-9_]{4,40}\/?$/.test(v);
    if (f.kind === "url") {
      try {
        const u = new URL(v);
        return /^https:\/\/[^\s\\]+$/i.test(v) && !u.username && !u.password && u.protocol === "https:";
      } catch {
        return false;
      }
    }
    return true;
  }
  var slots = fields.flatMap((f) => (f.shared ? [false] : [false, true]).map((en2) => ({ f, en: en2, k: keyFor(f, en2) })));
  function sanitize(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    const out = {};
    for (const [k, value] of Object.entries(data)) {
      const slot = slots.find((s) => s.k === k);
      if (!slot || typeof value !== "string") return null;
      const val = value.trim();
      if (val === slot.f.initial[+slot.en]) continue;
      if (!valid(slot.f, val)) return null;
      out[k] = val;
    }
    return out;
  }

  // katya-site/lib/render-copy.ts
  function renderCopy(doc, data, en2, origin2, mirror = false) {
    const copy = content(data, en2);
    const imageURL = (path) => uploaded.test(path) ? origin2 + path : stock.includes(path) ? (mirror ? "/public" : "") + path : "";
    const text = (selector, value) => doc.querySelectorAll(selector).forEach((n) => {
      if (n.textContent !== value) n.textContent = value;
    });
    const home = !!doc.querySelector(".hero");
    if (home) {
      doc.title = copy.metaTitle;
      doc.querySelector('meta[name="description"]')?.setAttribute("content", copy.metaDescription);
    }
    for (const f of fields) {
      if (!f.selector) continue;
      const val = copy[f.id];
      if (!valid(f, val)) continue;
      for (const node of doc.querySelectorAll(f.selector)) {
        if (f.kind === "image") {
          const src = imageURL(val);
          if (src && new URL(src, doc.baseURI).href !== node.src) node.setAttribute("src", src);
        } else if (f.kind === "url" || f.kind === "telegram") node.setAttribute("href", val);
        else if (f.kind === "alt") node.setAttribute("alt", val);
        else if (f.kind === "email") {
          node.setAttribute("href", "mailto:" + val);
          node.textContent = val;
        } else if (f.id === "statement") {
          const lead = node.querySelector("span");
          if (lead) node.replaceChildren(lead, doc.createTextNode(" " + val));
        } else if (node.textContent !== val) node.textContent = val;
      }
    }
    ["iov", "tochka-kyuri", "aelita"].forEach((slug, i) => {
      const card = ".project-card:nth-child(" + (i + 1) + ") ";
      const full = doc.querySelector(".case-page") && doc.location.pathname.split("/").includes(slug);
      const get = (k) => copy[slug + "_" + k];
      text(card + ".eyebrow", get("kind"));
      text(card + "h3", get("title"));
      text(card + ".project-copy p:last-of-type", get("summary"));
      if (full) {
        text(".case-page .eyebrow", get("kind"));
        text(".case-page h1", get("title"));
        text(".case-page .large-copy", get("detail"));
        if (/^https:\/\//i.test(get("link"))) doc.querySelector(".case-actions .button")?.setAttribute("href", get("link"));
        doc.title = get("title") + " · " + (en2 ? "Katya Abdulova" : "Катя Абдулова");
      }
      const box = doc.querySelector(full ? ".case-page figure" : card + ".project-image");
      const url = imageURL(get("image"));
      if (url) {
        const target = box || (full ? doc.createElement("figure") : null);
        if (!target) return;
        if (!box) {
          const a = doc.querySelector(".case-actions");
          if (a) a.parentNode?.insertBefore(target, a);
        }
        let img = target.querySelector("img");
        if (!img) {
          img = doc.createElement("img");
          target.replaceChildren(img);
          target.classList.remove("project-type");
          target.removeAttribute("aria-hidden");
        }
        if (img.src !== new URL(url, doc.baseURI).href) img.src = url;
        img.alt = get("imageAlt") || get("title");
      } else if (slug === "iov" && box?.querySelector("img")) {
        if (full) box.remove();
        else {
          box.classList.add("project-type");
          box.setAttribute("aria-hidden", "true");
          box.replaceChildren(...(en2 ? ["IOV", "Material"] : ["ИОВ", "материал"]).map((s) => {
            const el = doc.createElement("span");
            el.textContent = s;
            return el;
          }));
        }
      }
    });
  }

  // katya-site/lib/cinema.ts
  var filmEvent = {
    id: "cfc3a05e-fe7e-44ae-b887-4bc8d534c125",
    title: "Одержимость",
    startsAt: Date.parse("2026-12-20T17:00:00+03:00"),
    published: true,
    location: "Калуга, ул. Билибина, 33 · лофт «Креативного бюро»",
    description: "Для кого Эндрю играет последнее соло — для себя или для Флетчера? Разберём, почему финал фильма вызывает и восторг, и тревогу."
  };
  var filmEnd = Date.parse("2026-12-20T20:00:00+03:00");
  var filmPage = "https://aelita-production.ru/razgovor-o-kino-oderzhimost/";
  var campaign = "utm_source=katya_abdulova&utm_medium=referral&utm_campaign=whiplash_20261220";
  var eventLink = filmPage + "?" + campaign + "&utm_content=afisha";

  // mirror-ed.ts
  var origin = "https://katya-abdulova.devotedsnipe8.chatgpt.site";
  var en = document.documentElement.lang === "en";
  var key = "katya-public-portfolio-v1";
  function renderSchedule(edition) {
    const area = document.querySelector("#afisha .wrap");
    if (!area) return;
    const film = area.querySelector(".cinema");
    const show = edition.film;
    if (film && !film.dataset.postponed && Date.now() < filmEnd) {
      if (show === null) {
        const fallback = document.createElement("p");
        fallback.className = "agenda-empty";
        fallback.textContent = en ? "New dates will be announced soon." : "Ближайшие даты пока не объявлены.";
        if (edition.events?.some((evt) => evt.startsAt >= Date.now())) film.remove();
        else film.replaceWith(fallback);
      } else if (show?.id === filmEvent.id) {
        for (const [selector, field] of [["#cinema-name", "title"], [".cinema-copy p", "description"], [".cinema-ticket:first-child .cinema-format > span", "location"]]) {
          const node = film.querySelector(selector);
          if (node && typeof show[field] === "string" && (!en || show[field] !== filmEvent[field])) node.textContent = show[field];
        }
      }
    }
    if (!Array.isArray(edition.events)) return;
    const list = document.createElement("div");
    list.className = "agenda-list";
    for (const event of edition.events.slice(0, 12)) {
      if (!event || !Number.isFinite(event.startsAt) || event.startsAt < Date.now() || typeof event.id !== "string") continue;
      const article = document.createElement("article");
      article.className = "event";
      const body = document.createElement("div");
      for (const [tag, style, value] of [["p", "eyebrow", moscowDate(event.startsAt, en) + (en ? " · MSK" : " · МСК")], ["h3", "", event.title], ["p", "event-place", event.location], ["p", "", event.description]]) {
        const n = document.createElement(tag);
        n.className = style;
        n.textContent = value;
        body.append(n);
      }
      const link = document.createElement("a");
      link.href = origin + (en ? "/en/" : "/") + "?event=" + encodeURIComponent(event.id) + "#contact";
      link.className = "outline-link";
      link.textContent = en ? "Request a place" : "Подать заявку";
      article.append(body, link);
      list.append(article);
    }
    if (list.childElementCount) area.append(list);
  }
  function apply(edition) {
    if (edition?.format !== 1 || !Number.isSafeInteger(edition.revision)) return false;
    const overrides = sanitize(edition.data);
    if (!overrides) return false;
    if (Object.keys(overrides).length) {
      renderCopy(document, overrides, en, origin, true);
      window.dispatchEvent(new Event("portfolio-ready"));
    }
    renderSchedule(edition);
    return true;
  }
  async function load() {
    try {
      const r = await fetch(origin + "/api/portfolio", { credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(5500) });
      if (!r.ok) throw Error();
      const payload = await r.json();
      if (!apply(payload)) throw Error();
      try {
        localStorage.setItem(key, JSON.stringify(payload));
      } catch {
      }
    } catch {
      try {
        apply(JSON.parse(localStorage.getItem(key) || "null"));
      } catch {
      }
    }
  }
  void load();
})();
