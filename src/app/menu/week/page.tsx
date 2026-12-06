import { MenuTabs } from "@/components/MenuTabs";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { WEEKDAYS, WEEK_MENU, dayTotals } from "@/lib/menu";

export const metadata = { title: "Weekmenu · Thijs Fit" };

const nl = new Intl.NumberFormat("nl-NL");

export default function WeekMenuPage() {
  return (
    <main className={ui.page}>
      <div className={ui.inner}>
        <span className={ui.kicker}>7 dagen · elke dag een ander diner</span>
        <h1 className={ui.title}>Weekmenu</h1>
        <MenuTabs active="week" />

        {WEEK_MENU.map((meals, d) => {
          const t = dayTotals(meals);
          return (
            <section key={WEEKDAYS[d]}>
              <h2 className={ui.section} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span>{WEEKDAYS[d]}</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 400, color: "#4A5052" }}>
                  ±{nl.format(t.kcal)} kcal · {t.protein} g eiwit
                </span>
              </h2>
              <ol className={ui.list}>
                {meals.map((m) => (
                  <li key={m.slot} className={ui.row} style={{ gridTemplateColumns: "92px 1fr auto", minHeight: 46, padding: "6px 14px" }}>
                    <span style={{ fontSize: 12, color: "#4A5052" }}>{m.slot}</span>
                    <span style={{ fontSize: 14, fontWeight: m.slot === "Diner" ? 600 : 400 }}>{m.name}</span>
                    <span style={{ fontSize: 12, color: "#4A5052" }}>{m.protein} g</span>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
      <TabBar active="menu" />
    </main>
  );
}
