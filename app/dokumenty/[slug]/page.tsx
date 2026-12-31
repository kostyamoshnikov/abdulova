import SiteLink from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../navigation";
import { siteDocuments, type LegalSection } from "@/lib/site-documents";

type PageProps = { params: Promise<{ slug: string }> };

function findDocument(slug: string) {
  return Object.hasOwn(siteDocuments, slug) ? siteDocuments[slug as keyof typeof siteDocuments] : undefined;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return { title: findDocument(slug)?.title ?? "Правовые документы" };
}

export default async function DocumentPage({ params }: PageProps) {
  const { slug } = await params;
  const document = findDocument(slug);
  if (!document) notFound();
  const sections: LegalSection[] = document.sections;
  return <>
    <Header />
    <main className="wrap legal-page" id="content">
      <SiteLink prefetch={false} className="text-link" href="/dokumenty">Все документы</SiteLink>
      <h1>{document.title}</h1>
      <p className="large-copy">{document.intro}</p>
      {sections.map(({ id, heading, paragraphs }) => <section id={id} key={heading}>
        <h2>{heading}</h2>
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </section>)}
    </main>
    <Footer />
  </>;
}
