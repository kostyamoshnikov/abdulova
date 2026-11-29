import { notFound } from "next/navigation";
import { Footer, Header } from "@/app/navigation";
import { projects } from "@/lib/portfolio";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: projects.find((project) => project.slug === slug)?.title ?? "Проект" };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return <>
    <Header />
    <main className="wrap case-page">
      <a className="text-link" href="/#projects">Все проекты</a>
      <p className="eyebrow">{project.kind}</p>
      <h1>{project.title}</h1>
      <p className="large-copy">{project.detail}</p>
      {project.image && <figure><img src={project.image} alt={project.imageAlt} /></figure>}
      <div className="case-actions">
        <a className="button" href={project.link}>Подробнее о проекте</a>
        {slug === "iov" && <a className="outline-link" href="/kasting-iov">Открытый кастинг</a>}
        <a className="text-link" href="/#contact">Предложить сотрудничество</a>
      </div>
    </main>
    <Footer />
  </>;
}
