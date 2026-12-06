import { Suspense } from "react";
import { connection } from "next/server";
import { MealList } from "@/components/MealList";
import { MenuTabs } from "@/components/MenuTabs";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { getDashboard } from "@/lib/data";
import { WEEKDAYS, WEEK_MENU, dayTotals, weekdayIndex } from "@/lib/menu";
import { PLAN } from "@/lib/plan";
import { dayKey } from "@/lib/summary";

export const metadata = { title: "Menu · Thijs Fit" };

const nl = new Intl.NumberFormat("nl-NL");

async function Today() {
  await connection();
  const now = new Date();
  const idx = weekdayIndex(dayKey(now));
  const meals = WEEK_MENU[idx];
  const total = dayTotals(meals);
  const result = await getDashboard(now);
  const s = result.status === "ok" ? result.summary : null;
  return (
    <>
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
      <h2 className={ui.section}>
        {WEEKDAYS[idx]} · ±{nl.format(total.kcal)} kcal · {total.protein} g eiwit
      </h2>
      <MealList meals={meals} />
    </>
  );
}

export default function MenuPage() {
  return (
    <main className={ui.page}>
      <div className={ui.inner}>
        <span className={ui.kicker}>Uit MyFitnessPal via Apple Health</span>
        <h1 className={ui.title}>Menu</h1>
        <MenuTabs active="vandaag" />

        <Suspense fallback={<div style={{ height: 600 }} />}>
          <Today />
        </Suspense>

        <p className={ui.note} style={{ marginTop: 10 }}>
          Waarden zijn afgeronde schattingen. Rijst, pasta en mie weeg je droog. Log wat je eet in MyFitnessPal, dan verschijnt het hierboven.
        </p>
      </div>
      <TabBar active="menu" />
    </main>
  );
}
