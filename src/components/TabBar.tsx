import Link from "next/link";
import ui from "./ui.module.css";

type Tab = "vandaag" | "training" | "menu" | "lichaam";

const TABS: { id: Tab; href: string; label: string; icon: React.ReactNode }[] = [
  {
    id: "vandaag",
    href: "/",
    label: "Vandaag",
    icon: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  },
  {
    id: "training",
    href: "/training",
    label: "Training",
    icon: <path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12" />,
  },
  {
    id: "menu",
    href: "/menu",
    label: "Menu",
    icon: <path d="M7 3v8a3 3 0 0 0 3 3v7M10 3v6M4 3v6a3 3 0 0 0 3 3M17 21V3c-2 1-3 4-3 8h3" />,
  },
  {
    id: "lichaam",
    href: "/lichaam",
    label: "Lichaam",
    icon: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  },
];

export function TabBar({ active }: { active: Tab }) {
  return (
    <nav className={ui.tabbar} aria-label="Hoofdmenu">
      {TABS.map((t) => (
        <Link key={t.id} href={t.href} className={t.id === active ? ui.tabActive : ui.tab} aria-current={t.id === active ? "page" : undefined}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {t.icon}
          </svg>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={ui.circle} aria-label={label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </Link>
  );
}
