"use client";

import { useEffect, useState } from "react";
import ui from "./ui.module.css";

export type ShoppingRow = {
  id: string;
  name: string;
  detail: string; // bijv. "3 × beker 450 g · 1 kg nodig"
  cost: number;
  url: string;
  pantry: boolean;
};

export type ShoppingGroup = { category: string; rows: ShoppingRow[] };

const KEY = "thijsfit-boodschappen";
const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

function load(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function ShoppingChecklist({ groups }: { groups: ShoppingGroup[] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [pantryOn, setPantryOn] = useState(false);

  useEffect(() => {
    // Afgevinkte items van deze telefoon terugzetten (na het laden, om hydratie-verschillen te voorkomen).
    const saved = load();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved.length) setChecked(new Set(saved));
  }, []);

  const toggle = (id: string) => {
    const next = new Set(checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChecked(next);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      // opslaan lukt niet (privémodus): lijst werkt dan alleen in deze sessie
    }
  };

  const reset = () => {
    setChecked(new Set());
    try {
      localStorage.removeItem(KEY);
    } catch {}
  };

  const rows = groups.flatMap((g) => g.rows).filter((r) => pantryOn || !r.pantry);
  const total = rows.reduce((a, r) => a + r.cost, 0);
  const left = rows.filter((r) => !checked.has(r.id)).reduce((a, r) => a + r.cost, 0);

  return (
    <>
      <div className={ui.tiles}>
        <div className={ui.tile}>
          <span className={ui.tileLabel}>Geschatte kosten</span>
          <span className={ui.tileValue}>{euro.format(total)}</span>
        </div>
        <div className={ui.tile}>
          <span className={ui.tileLabel}>Nog te halen</span>
          <span className={ui.tileValue}>{euro.format(left)}</span>
        </div>
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, fontSize: 14, minHeight: 44 }}>
        <input type="checkbox" checked={pantryOn} onChange={(e) => setPantryOn(e.target.checked)} style={{ width: 20, height: 20 }} />
        Voorraad meerekenen (olie, honing, ketjap, whey)
      </label>

      {groups.map((g) => {
        const visible = g.rows.filter((r) => pantryOn || !r.pantry);
        if (visible.length === 0) return null;
        return (
          <section key={g.category}>
            <h2 className={ui.section}>{g.category}</h2>
            <ul className={ui.list}>
              {visible.map((r) => {
                const done = checked.has(r.id);
                return (
                  <li key={r.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center" }}>
                    <label className={ui.row} style={{ gridTemplateColumns: "32px 1fr auto", cursor: "pointer", opacity: done ? 0.45 : 1 }}>
                      <input type="checkbox" checked={done} onChange={() => toggle(r.id)} style={{ width: 22, height: 22, accentColor: "#111415" }} />
                      <span>
                        <span className={ui.rowTitle} style={{ textDecoration: done ? "line-through" : "none" }}>
                          {r.name}
                        </span>
                        <span className={ui.rowSub}>{r.detail}</span>
                      </span>
                      <span style={{ fontFamily: "var(--font-head)", fontWeight: 500, fontSize: 16 }}>{euro.format(r.cost)}</span>
                    </label>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Zoek ${r.name} bij Jumbo`}
                      style={{ marginRight: 10, padding: "8px 10px", borderRadius: 14, background: "#fff", fontSize: 12, fontWeight: 600, color: "#111415", textDecoration: "none" }}
                    >
                      Jumbo ↗
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <button type="button" className={ui.primary} style={{ width: "100%", background: "#fff", color: "#111415" }} onClick={reset}>
        Lijst leegmaken voor nieuwe week
      </button>
    </>
  );
}
