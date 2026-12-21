"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import css from "./Log.module.css";

type DayLog = {
  sets: Record<string, number[]>;
  weights: Record<string, number>;
  last: Record<string, { kg: number; day: string }>;
  food: { kcal: number | null; protein: number | null };
};

type Ctx = {
  log: DayLog;
  synced: boolean; // false = alleen op dit apparaat bewaard
  toggleSet: (exercise: string, set: number) => void;
  setWeight: (exercise: string, kg: number | null) => void;
  setFood: (kcal: number | null, protein: number | null) => void;
};

const EMPTY: DayLog = { sets: {}, weights: {}, last: {}, food: { kcal: null, protein: null } };
const LogContext = createContext<Ctx | null>(null);
const key = (day: string) => `thijsfit-log-${day}`;

function loadLocal(day: string): DayLog {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(key(day)) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

/** Haalt het logboek van één dag op (database, met de telefoon als reserve) en bewaart wijzigingen direct. */
export function LogProvider({ day, children }: { day: string; children: ReactNode }) {
  const [log, setLog] = useState<DayLog>(EMPTY);
  const [synced, setSynced] = useState(true);
  const logRef = useRef(log);

  const update = useCallback(
    (fn: (l: DayLog) => DayLog) => {
      const next = fn(logRef.current);
      logRef.current = next;
      setLog(next);
      try {
        localStorage.setItem(key(day), JSON.stringify(next));
      } catch {}
    },
    [day],
  );

  useEffect(() => {
    let cancelled = false;
    const local = loadLocal(day);
    logRef.current = local;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLog(local);
    fetch(`/api/log?day=${day}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { log: DayLog }) => {
        if (cancelled) return;
        logRef.current = d.log;
        setLog(d.log);
        setSynced(true);
        try {
          localStorage.setItem(key(day), JSON.stringify(d.log));
        } catch {}
      })
      .catch(() => !cancelled && setSynced(false));
    return () => {
      cancelled = true;
    };
  }, [day]);

  const send = useCallback(
    (body: object) => {
      fetch("/api/log", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ day, ...body }) })
        .then((r) => setSynced(r.ok))
        .catch(() => setSynced(false));
    },
    [day],
  );

  const toggleSet = (exercise: string, set: number) => {
    const done = !(logRef.current.sets[exercise] ?? []).includes(set);
    update((l) => {
      const cur = l.sets[exercise] ?? [];
      return { ...l, sets: { ...l.sets, [exercise]: done ? [...cur, set] : cur.filter((n) => n !== set) } };
    });
    send({ kind: "set", exercise, set, done });
  };

  const setWeight = (exercise: string, kg: number | null) => {
    update((l) => {
      const weights = { ...l.weights };
      if (kg === null) delete weights[exercise];
      else weights[exercise] = kg;
      return { ...l, weights };
    });
    send({ kind: "weight", exercise, kg });
  };

  const setFood = (kcal: number | null, protein: number | null) => {
    update((l) => ({ ...l, food: { kcal, protein } }));
    send({ kind: "food", kcal, protein });
  };

  return <LogContext.Provider value={{ log, synced, toggleSet, setWeight, setFood }}>{children}</LogContext.Provider>;
}

function useLog(): Ctx {
  const ctx = useContext(LogContext);
  if (!ctx) throw new Error("LogProvider ontbreekt");
  return ctx;
}

const kgFmt = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 2 });
const parseNum = (v: string): number | null => {
  const t = v.replace(",", ".").trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** Nummer van de oefening; wordt een vinkje als alle sets zijn afgevinkt. */
export function ExerciseBadge({ exercise, sets, label, className, doneClassName }: { exercise: string; sets: number; label: string; className: string; doneClassName: string }) {
  const { log } = useLog();
  const done = (log.sets[exercise] ?? []).length >= sets;
  return (
    <span className={done ? doneClassName : className} aria-label={done ? `${label}, klaar` : label}>
      {done ? "✓" : label}
    </span>
  );
}

/** Sets afvinken en de gebruikte kilo's invullen. */
export function ExerciseLog({ exercise, sets, start, bodyweight }: { exercise: string; sets: number; start: string; bodyweight: boolean }) {
  const { log, toggleSet, setWeight, synced } = useLog();
  const done = log.sets[exercise] ?? [];
  const kg = log.weights[exercise];
  const last = log.last[exercise];
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? (kg === undefined ? "" : kgFmt.format(kg));

  const commit = () => {
    if (draft === null) return;
    const n = parseNum(draft);
    setDraft(null);
    if (n !== (kg ?? null)) setWeight(exercise, n);
  };

  return (
    <div className={css.log}>
      <div className={css.sets} role="group" aria-label="Sets afvinken">
        {Array.from({ length: sets }, (_, i) => i + 1).map((n) => {
          const on = done.includes(n);
          return (
            <button key={n} type="button" className={on ? css.setOn : css.set} aria-pressed={on} onClick={() => toggleSet(exercise, n)}>
              {on ? "✓" : `Set ${n}`}
            </button>
          );
        })}
      </div>
      <div className={css.weight}>
        <span className={css.label}>Startgewicht</span>
        <span>{start}</span>
        {!bodyweight && (
          <>
            <label className={css.label} htmlFor={`kg-${exercise}`}>
              Vandaag
            </label>
            <span className={css.kgField}>
              <input
                id={`kg-${exercise}`}
                className={css.input}
                inputMode="decimal"
                placeholder={last ? kgFmt.format(last.kg) : "kg"}
                value={value}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commit}
                onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
              />
              <span>kg</span>
            </span>
            {last && (
              <>
                <span className={css.label}>Vorige keer</span>
                <span>{kgFmt.format(last.kg)} kg</span>
              </>
            )}
          </>
        )}
      </div>
      {!synced && <p className={css.warn}>Alleen op dit apparaat bewaard: de database is nu niet bereikbaar.</p>}
    </div>
  );
}

const nl = new Intl.NumberFormat("nl-NL");

/** Wat je echt gegeten hebt, tegenover het doel. */
export function FoodLog({ kcalGoal, proteinGoal, planned }: { kcalGoal: number; proteinGoal: number; planned: number }) {
  const { log, setFood, synced } = useLog();
  const [kcalDraft, setKcalDraft] = useState<string | null>(null);
  const [proteinDraft, setProteinDraft] = useState<string | null>(null);
  const kcal = log.food.kcal;
  const protein = log.food.protein;

  const commit = () => {
    if (kcalDraft === null && proteinDraft === null) return;
    const k = kcalDraft === null ? kcal : parseNum(kcalDraft);
    const p = proteinDraft === null ? protein : parseNum(proteinDraft);
    setKcalDraft(null);
    setProteinDraft(null);
    if (k !== kcal || p !== protein) setFood(k === null ? null : Math.round(k), p === null ? null : Math.round(p));
  };

  const bar = (val: number | null, goal: number) => Math.min(100, Math.round(((val ?? 0) / goal) * 100));
  const diff = kcal === null ? null : kcal - kcalGoal;

  return (
    <div className={css.food}>
      <div className={css.foodRow}>
        <label className={css.foodLabel} htmlFor="food-kcal">
          Gegeten
        </label>
        <span className={css.kgField}>
          <input
            id="food-kcal"
            className={css.input}
            inputMode="numeric"
            placeholder={nl.format(planned)}
            value={kcalDraft ?? (kcal === null ? "" : String(kcal))}
            onChange={(e) => setKcalDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
          />
          <span>kcal</span>
        </span>
        <span className={css.bar}>
          <span style={{ width: `${bar(kcal, kcalGoal)}%` }} className={diff !== null && diff > 150 ? css.barOver : css.barFill} />
        </span>
      </div>
      <div className={css.foodRow}>
        <label className={css.foodLabel} htmlFor="food-protein">
          Eiwit
        </label>
        <span className={css.kgField}>
          <input
            id="food-protein"
            className={css.input}
            inputMode="numeric"
            placeholder={String(proteinGoal)}
            value={proteinDraft ?? (protein === null ? "" : String(protein))}
            onChange={(e) => setProteinDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
          />
          <span>g</span>
        </span>
        <span className={css.bar}>
          <span style={{ width: `${bar(protein, proteinGoal)}%` }} className={css.barFill} />
        </span>
      </div>
      <p className={css.foodNote}>
        {kcal === null
          ? `Vul 's avonds in wat je echt at, bijvoorbeeld uit MyFitnessPal. Doel ±${nl.format(kcalGoal)} kcal en ${proteinGoal} g eiwit.`
          : diff! > 150
            ? `${nl.format(diff!)} kcal boven je doel. Geen drama; morgen gewoon weer het plan.`
            : diff! < -500
              ? `${nl.format(-diff!)} kcal onder je doel. Te weinig eten kost spier; eet wat bij.`
              : `Binnen je doel van ±${nl.format(kcalGoal)} kcal.`}
        {protein !== null && protein < proteinGoal - 20 ? ` Eiwit nog ${proteinGoal - protein} g te gaan.` : ""}
      </p>
      {!synced && <p className={css.warn}>Alleen op dit apparaat bewaard: de database is nu niet bereikbaar.</p>}
    </div>
  );
}
