import type { Metadata } from "next";
import { QuickNav } from "./quick-nav";
import { katyaAdmin } from "@/lib/katya-server";
import "./globals.css";
import "./site-footer.css";
import { CookieNotice } from "./site-footer";

export const metadata: Metadata = {
  title: { default: "Катя Абдулова — режиссёр, продюсер и куратор", template: "%s · Катя Абдулова" },
  description: "Проекты Кати Абдуловой в театре, кино и современном искусстве. Афиша, лекции и сотрудничество.",
  icons: { icon: "/favicon.svg" },
};

export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const owner=await katyaAdmin();
  return <html lang="ru"><body>{children}<QuickNav owner={owner}/><CookieNotice /><script src="/scripts/cookies.js" defer /></body></html>;
}
