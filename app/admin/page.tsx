import { chatGPTSignInPath, chatGPTSignOutPath, getChatGPTUser } from "@/app/chatgpt-auth";
import { adminData, katyaAdmin } from "@/lib/katya-server";
import { AdminWorkspace } from "./workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Панель владельца", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await getChatGPTUser();
  const allowed = user && await katyaAdmin();
  if (!allowed) return (
    <main className="wrap admin-shell">
      <a href="/" className="text-link">На сайт</a>
      <h1>Панель владельца</h1>
      {user ? <p>У этого аккаунта нет доступа к панели.</p>
        : <a className="button" href={chatGPTSignInPath("/admin")} target="_top">Войти через ChatGPT</a>}
    </main>
  );

  const data = await adminData().catch(() => null);
  return <main className="wrap admin-shell">
    <header className="admin-head">
      <a href="/" className="text-link">На сайт</a>
      <a href={chatGPTSignOutPath("/")} className="text-link" target="_top">Выйти</a>
    </header>
    <h1>Панель владельца</h1>
    {data ? <AdminWorkspace events={data[0]} inquiries={data[1]} casting={data[2]} /> : <p role="alert">Хранилище временно недоступно.</p>}
  </main>;
}
