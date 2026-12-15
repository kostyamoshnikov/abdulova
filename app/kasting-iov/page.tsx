import { CastingContent } from "../casting-content";
import { Footer, Header } from "../navigation";
import { casting, castingOpen } from "@/lib/casting";

export const metadata = castingOpen
  ? { title: casting.title, description: casting.summary }
  : { title: "Приём анкет завершён", robots: { index: false, follow: true } };

export const dynamic = "force-dynamic";

export default async function CastingPage({ searchParams }: { searchParams: Promise<{ zayavka?: string }> }) {
  if (!castingOpen) return <>
    <Header />
    <main className="wrap case-page" id="content">
      <p className="eyebrow">ИОВ:материал</p>
      <h1>Приём анкет завершён</h1>
      <div className="case-actions">
        <a className="outline-link" href="/proekty/iov">О спектакле</a>
        <a className="text-link" href="/#afisha">Афиша</a>
      </div>
    </main>
    <Footer />
  </>;
  const received = (await searchParams).zayavka === "prinyata";
  return <>
    <Header />
    <CastingContent received={received} />
    <Footer />
    <script src="/scripts/casting-application.js" defer />
  </>;
}
