import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Катя Абдулова — режиссёр, продюсер и куратор", template: "%s · Катя Абдулова" },
  description: "Проекты Кати Абдуловой в театре, кино и современном искусстве. Афиша, лекции и сотрудничество.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
