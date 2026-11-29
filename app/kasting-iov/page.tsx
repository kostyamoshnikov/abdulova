import { CastingContent } from "../casting-content";
import { Footer, Header } from "../navigation";
import { casting } from "@/lib/casting";

export const metadata = { title: casting.title, description: casting.summary };

export const dynamic = "force-dynamic";

export default async function CastingPage({ searchParams }: { searchParams: Promise<{ zayavka?: string }> }) {
  const received = (await searchParams).zayavka === "prinyata";
  return <>
    <Header />
    <CastingContent received={received} />
    <Footer />
    <script src="/scripts/casting-application.js" defer />
  </>;
}
