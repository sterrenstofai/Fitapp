import ui from "./ui.module.css";
import type { Meal } from "@/lib/menu";

export function MealList({ meals }: { meals: Meal[] }) {
  return (
    <ol className={ui.list}>
      {meals.map((m) => (
        <li key={m.slot} className={ui.row} style={{ gridTemplateColumns: "48px 1fr auto", alignItems: "start", padding: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: "#4A5052", paddingTop: 2 }}>{m.time}</span>
          <span>
            <span className={ui.rowSub} style={{ marginTop: 0 }}>
              {m.slot}
            </span>
            <span className={ui.rowTitle}>{m.name}</span>
            <span style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {m.ingredients.map((it) => (
                <span key={it.label} style={{ padding: "5px 10px", borderRadius: 14, background: "#fff", fontSize: 12 }}>
                  {it.label}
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
  );
}
