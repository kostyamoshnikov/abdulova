"use client";

import { useRef } from "react";

export function MobileNavigation({ sections }: { sections: { href: string; label: string }[] }) {
  const menu = useRef<HTMLElement>(null);

  return (
    <div className="mobile-navigation">
      <button className="menu-toggle" type="button" popoverTarget="mobile-sections" aria-label="Меню сайта">
        <span aria-hidden="true" /><span aria-hidden="true" />
      </button>
      <nav id="mobile-sections" className="mobile-nav" aria-label="Разделы сайта" popover="auto" ref={menu}>
        {sections.map(({ href, label }) => (
          <a key={href} href={href} onClick={() => menu.current?.hidePopover()}>{label}</a>
        ))}
      </nav>
    </div>
  );
}
