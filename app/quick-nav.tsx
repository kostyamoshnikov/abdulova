"use client";
import { usePathname } from "next/navigation";

export function QuickNav({owner}:{owner:boolean}){
 const path=usePathname() || "/";
 if (path === "/mini") return null;
 const tab=path.startsWith("/admin")?"/admin":path.startsWith("/kabinet")?"/kabinet":"/";
 const links=owner?[["/","Сайт"],["/kabinet","Кабинет"],["/admin","Панель"]]:[["/","Сайт"],["/#afisha","Афиша"],["/kabinet","Кабинет"]];
 return <nav className={"ka-quick"+(owner?" ka-quick-owner":"")} aria-label="Быстрый доступ">
  {links.map(([href,title])=><a key={href} href={href} aria-current={tab===href?"page":undefined}>{title}</a>)}
 </nav>
}
