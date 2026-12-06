import Link from "next/link";

const TABS = [
  { id: "vandaag", href: "/menu", label: "Vandaag" },
  { id: "week", href: "/menu/week", label: "Week" },
  { id: "boodschappen", href: "/menu/boodschappen", label: "Boodschappen" },
] as const;

export function MenuTabs({ active }: { active: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="Menu-onderdelen" style={{ display: "flex", gap: 6, marginTop: 14, padding: 4, borderRadius: 22, background: "rgba(255,255,255,0.6)", border: "1px solid #fff" }}>
      {TABS.map((t) => (
        <Link
          key={t.id}
          href={t.href}
          aria-current={t.id === active ? "page" : undefined}
          style={{
            flex: 1,
            height: 36,
            borderRadius: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: t.id === active ? 600 : 400,
            background: t.id === active ? "#111415" : "transparent",
            color: t.id === active ? "#fff" : "#111415",
            textDecoration: "none",
          }}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
