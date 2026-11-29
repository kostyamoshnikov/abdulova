(() => {
  const form = document.querySelector("[data-cast-form]");
  if (!form) return;

  const status = form.querySelector("[data-cast-status]");
  const draft = form.querySelector("[data-cast-draft]");
  const preview = draft.querySelector("textarea");
  const copy = form.querySelector("[data-cast-copy]");

  function applicationText() {
    const values = new FormData(form);
    const value = (name) => String(values.get(name) ?? "").trim();

    for (const field of ["name", "contact", "bio"]) {
      form.elements.namedItem(field).setCustomValidity(value(field) ? "" : "Заполните это поле.");
    }

    for (const field of ["photos", "video"]) {
      const link = value(field);
      form.elements.namedItem(field).setCustomValidity(
        /^https?:\/\//i.test(link) || !link ? "" : "Укажите ссылку, начинающуюся с https:// или http://.",
      );
    }
    if (!form.reportValidity()) return null;

    const lines = [
      form.dataset.subject,
      "",
      "Имя и фамилия: " + value("name"),
      "Почта или Telegram: " + value("contact"),
      "Роль: " + value("role"),
      "",
      "Творческая биография:",
      value("bio"),
      "",
      "Актуальные фотографии: " + value("photos"),
      "Видеовизитка: " + value("video"),
    ];
    if (value("works")) lines.push("", "Актёрские работы:", value("works"));
    lines.push("", "Даю согласие на обработку персональных данных для участия в кастинге.");
    return lines.join("\r\n");
  }

  form.addEventListener("input", (event) => {
    if (typeof event.target.setCustomValidity === "function") event.target.setCustomValidity("");
    draft.hidden = true;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const body = applicationText();
    if (!body) return;
    const mailto = "mailto:" + form.dataset.recipient +
      "?subject=" + encodeURIComponent(form.dataset.subject) + "&body=" + encodeURIComponent(body);
    if (mailto.length > 3500) {
      preview.value = body;
      draft.hidden = false;
      preview.focus();
      preview.select();
      status.textContent = "Анкета длинная. Скопируйте текст и вставьте его в письмо или сообщение в Telegram.";
      return;
    }
    status.textContent = "Письмо подготовлено. Нажмите «Отправить» в почтовом приложении.";
    window.location.href = mailto;
  });

  copy.addEventListener("click", async () => {
    const body = applicationText();
    if (!body) return;
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = "Анкета скопирована. Вставьте текст в письмо или сообщение в Telegram.";
    } catch {
      preview.value = body;
      draft.hidden = false;
      preview.focus();
      preview.select();
      status.textContent = "Скопируйте выделенный текст анкеты и отправьте его в Telegram или по почте.";
    }
  });

  form.hidden = false;
})();
