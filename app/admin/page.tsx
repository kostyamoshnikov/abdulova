import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole } from "lucide-react";
import { chatGPTSignInPath, chatGPTSignOutPath, getChatGPTUser } from "@/app/chatgpt-auth";
import { adminData, katyaAdmin } from "@/lib/katya-server";
import { AdminWorkspace } from "./workspace";
import "./panel.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Панель владельца", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await getChatGPTUser();
  const allowed = user && await katyaAdmin();
  const data = allowed ? await adminData().catch(() => null) : null;
  if (data) return <AdminWorkspace initial={data} signOut={chatGPTSignOutPath("/")} />;

  return <main className="ka ka-login">
    <Link className="ka-link" href="/"><ArrowLeft size={18}/> На сайт</Link>
    <div>
      <span className="ka-caption"><LockKeyhole size={15}/> Катя Абдулова</span>
      <h1>Панель<br/>владельца</h1>
      {allowed ? <>
        <p role="alert">Не удалось загрузить данные.</p>
        <a className="ka-btn light" href="/admin">Повторить</a>
      </> : user ? <>
        <p>У этого аккаунта нет доступа к панели.</p>
        <a className="ka-btn light" href={chatGPTSignOutPath("/admin")} target="_top">Сменить аккаунт</a>
      </> : <a className="ka-btn light" href={chatGPTSignInPath("/admin")} target="_top">
        Войти через ChatGPT <ArrowUpRight size={18}/>
      </a>}
    </div>
  <footer className="pc-legal" data-orgculture-credit>Разработка — <a href="https://orgculture.ru/" target="_blank" rel="noopener noreferrer">Организованная Культурность</a></footer></main>;
}
