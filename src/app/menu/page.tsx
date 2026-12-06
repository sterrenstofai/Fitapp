import { Suspense } from "react";
import { connection } from "next/server";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { getDashboard } from "@/lib/data";
import { MENU, MENU_TOTAL } from "@/lib/menu";
import { PLAN } from "@/lib/plan";

export const metadata = { title: "Menu · Thijs Fit" };

const nl = new Intl.NumberFormat("nl-NL");

async function Today() {
  await connection();
  const result = await getDashboard(new Date());
  const s = result.status === "ok" ? result.summary : null;
  return (
    <div className={ui.tiles}>
      <div className={ui.tile}>
        <span className={ui.tileLabel}>Eiwit gegeten</span>
        <span className={ui.tileValue}>
          {s?.proteinToday ?? "—"}
          <small> / {PLAN.proteinGoalG} g</small>
        </span>
      </div>
      <div className={ui.tile}>
        <span className={ui.tileLabel}>Kcal gegeten</span>
        <span className={ui.tileValue}>
          {s?.kcalToday === null || s?.kcalToday === undefined ? "—" : nl.format(s.kcalToday)}
          <small> / {nl.format(PLAN.kcalGoal)}</small>
        </span>
      </div>
    </div>
  );
}

export default function MenuPage() {
  return (
    <main className={ui.page}>
      <div className={ui.inner}>
        <span className={ui.kicker}>Uit MyFitnessPal via Apple Health</span>
        <h1 className={ui.title}>Menu</h1>

        <Suspense fallback={<div style={{ height: 112 }} />}>
          <Today />
        </Suspense>

        <h2 className={ui.section}>
          Dagmenu · ±{nl.format(MENU_TOTAL.kcal)} kcal · {MENU_TOTAL.protein} g eiwit
        </h2>
        <ol className={ui.list}>
          {MENU.map((m) => (
            <li key={m.name} className={ui.row} style={{ gridTemplateColumns: "48px 1fr auto", alignItems: "start", padding: "14px" }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: "#4A5052", paddingTop: 2 }}>{m.time}</span>
              <span>
                <span className={ui.rowTitle}>{m.name}</span>
                <span style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {m.items.map((it) => (
                    <span key={it} style={{ padding: "5px 10px", borderRadius: 14, background: "#fff", fontSize: 12 }}>
                      {it}
                    </span>
                  ))}
                </span>
              </span>
              <span style={{ textAlign: "right", fontFamily: "var(--font-head)", fontWeight: 500, fontSize: 18, lineHeight: 1.1 }}>
                {m.kcal}
                <span className={ui.rowSub}>{m.protein} g</span>
              </span>
            </li>
          ))}
        </ol>
        <p className={ui.note} style={{ marginTop: 10 }}>
          Waarden zijn afgerond. Rijst weeg je droog. Log wat je eet in MyFitnessPal, dan verschijnt het hierboven.
        </p>
      </div>
      <TabBar active="menu" />
    </main>
  );
}
