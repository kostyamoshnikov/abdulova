import { Footer, Header } from "../navigation";
import { aelitaDocuments, company, siteDocuments } from "@/lib/site-documents";

export const metadata = { title: "Правовые документы" };

export default function DocumentsPage() {
  return <>
    <Header />
    <main className="wrap legal-page" id="content">
      <h1>Правовые документы</h1>
      <section>
        <h2>Сайт Кати Абдуловой</h2>
        <ul>{Object.entries(siteDocuments).map(([slug, document]) => (
          <li key={slug}><a href={`/dokumenty/${slug}`}>{document.title}</a></li>
        ))}</ul>
      </section>
      <section>
        <h2>Документы АЭЛИТЫ</h2>
        <p>Официальные документы компании, включая условия продажи и возврата билетов.</p>
        <ul>{aelitaDocuments.map(([title, href]) => <li key={href}><a href={href}>{title}</a></li>)}</ul>
      </section>
      <section>
        <h2>Реквизиты оператора</h2>
        <p>{company.name}. ИНН {company.inn} · ОГРН {company.ogrn}. {company.address}.</p>
        <p><a href={`mailto:${company.email}`}>{company.email}</a></p>
      </section>
    </main>
    <Footer />
  </>;
}
