import { casting, castingConsentRevision } from "@/lib/casting";
import { company } from "@/lib/site-documents";

export function CastingTeaser({ href = "/kasting-iov" }: { href?: string }) {
  return <section className="cast-teaser wrap" aria-labelledby="cast-announcement">
    <div>
      <p className="eyebrow">{casting.city}</p>
      <h2 id="cast-announcement">{casting.title}</h2>
      <p>{casting.summary}</p>
    </div>
    <a className="outline-link" href={href}>Подробнее и заявка</a>
  </section>;
}

export function CastingContent({
  documentsHref = "/dokumenty/soglasie#kasting", backHref = "/", submitUrl = "/api/casting", received = false,
}: { documentsHref?: string; backHref?: string; submitUrl?: string; received?: boolean }) {
  const emailHref = `mailto:${company.email}?subject=${encodeURIComponent(casting.subject)}`;
  return <main className="wrap legal-page casting-page" id="content">
    <a className="text-link" href={backHref}>На главную</a>
    <p className="eyebrow">{casting.city}</p>
    <h1>{casting.title}</h1>
    <p className="large-copy">{casting.intro}</p>
    <div className="case-actions"><a className="button" href="#zayavka">Подать заявку</a></div>
    <section>
      <h2>Кого ищем</h2>
      <p>Двух артистов драматического театра.</p>
      <ul>{casting.roles.map(role => <li key={role}>{role}</li>)}</ul>
      <p>{casting.requirements}</p>
    </section>
    <section>
      <h2>Как устроена новая редакция</h2>
      <p>{casting.concept}</p>
      <blockquote>{casting.question}</blockquote>
      <p>{casting.improvisation}</p>
      <p>{casting.about}</p>
      <p><strong>Режиссёр</strong> — Катя Абдулова.</p>
    </section>
    <section className="cast-apply" id="zayavka">
      <h2>Подать заявку</h2>
      <p>Подготовьте материалы для отбора.</p>
      <ul>{casting.materials.map(item => <li key={item}>{item}</li>)}</ul>
      <p>Заполните анкету ниже. Если возникнет вопрос, напишите <a href={casting.telegram}>@katya_abdulova</a> в Telegram или <a href={emailHref}>{company.email}</a>.</p>
      {received && <p className="form-success" role="status">Заявка на кастинг получена.</p>}
      <form className="cast-form" method="post" action={submitUrl} data-cast-form data-endpoint={submitUrl} data-consent-revision={castingConsentRevision}>
        <input type="hidden" name="consentRevision" value={castingConsentRevision} />
        <fieldset>
          <div className="form-row">
            <label>Имя и фамилия<input name="name" autoComplete="name" maxLength={120} required /></label>
            <label>Почта или @имя в Telegram для ответа<input name="contact" maxLength={180} required /></label>
          </div>
          <label>Роль<select name="role" defaultValue="" required>
            <option value="">Выберите роль</option>
            {casting.roles.map(role => <option key={role}>{role}</option>)}
          </select></label>
          <label>Краткая творческая биография<textarea name="bio" rows={5} maxLength={1400} required /></label>
          <label>Ссылка на актуальные фотографии<input name="photos" type="url" maxLength={300} required /></label>
          <label>Ссылка на видеовизитку<input name="video" type="url" maxLength={300} required /></label>
          <label>Ссылки на актёрские работы (по одной на строку, если есть)<textarea name="works" rows={2} maxLength={450} /></label>
          <label className="consent"><input name="consent" value="yes" type="checkbox" required /><span>Даю ООО «АЭЛИТА ПРОДАКШЕН» <a href={documentsHref}>согласие на обработку персональных данных</a> для участия в кастинге.</span></label>
          <label hidden>Веб-сайт<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="button" type="submit">Отправить заявку</button>
          <p className="form-note" data-cast-status role="status">Проверьте, что фотографии и видео открываются по ссылкам.</p>
        </fieldset>
      </form>
    </section>
  </main>;
}
