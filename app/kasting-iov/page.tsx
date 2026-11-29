import { CastingContent } from "../casting-content";
import { Footer, Header } from "../navigation";
import { casting } from "@/lib/casting";

export const metadata = { title: casting.title, description: casting.summary };

export default function CastingPage() {
  return <>
    <Header />
    <CastingContent />
    <Footer />
    <script src="/scripts/casting.js" defer />
  </>;
}
