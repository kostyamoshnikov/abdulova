(() => {
  const initialized = new WeakSet();
  function initialize() {
    const form = document.querySelector("[data-cast-form]");
    if (!form || initialized.has(form)) return;
    initialized.add(form);

    const status = form.querySelector("[data-cast-status]");
    const fields = form.querySelector("fieldset");
    const button = form.querySelector('button[type="submit"]');
    let request;
    let sending = false;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (sending) return;

      const values = new FormData(form);
      const value = (name) => String(values.get(name) ?? "").trim();
      const application = {
        name: value("name"),
        contact: value("contact"),
        role: value("role"),
        bio: value("bio"),
        photos: value("photos"),
        video: value("video"),
        works: value("works"),
        website: value("website"),
        consent: values.has("consent"),
        consentRevision: form.dataset.consentRevision,
      };

      const payload = JSON.stringify(application);
      if (request?.payload !== payload) request = { payload, id: crypto.randomUUID() };
      sending = true;
      fields.disabled = true;
      button.textContent = "Отправляем…";
      status.textContent = "";

      try {
        const response = await fetch(form.dataset.endpoint, {
          method: "POST",
          credentials: "omit",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...application, id: request.id }),
        });
        const result = await response.json();
        status.textContent = result.message;
        if (response.ok) {
          form.reset();
          request = undefined;
        }
      } catch {
        status.textContent = "Не удалось отправить анкету. Проверьте соединение и попробуйте ещё раз.";
      } finally {
        sending = false;
        fields.disabled = false;
        button.textContent = "Отправить заявку";
      }
    });

    form.hidden = false;
  }

  initialize();
  document.addEventListener("DOMContentLoaded", initialize, { once: true });
  new MutationObserver(initialize).observe(document.documentElement, { childList: true, subtree: true });
})();
