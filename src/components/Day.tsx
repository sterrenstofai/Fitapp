"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { DayPatch } from "@/lib/day";
import {
  TIME_LABELS, blocksFor, isWorkday, minutes, nextWorkday, nowAndNext, parseRhythm, phaseNote, type Rhythm, type TimeKey,
} from "@/lib/rhythm";
import css from "./Day.module.css";

const TZ = "Europe/Amsterdam";
const clockFmt = new Intl.DateTimeFormat("nl-NL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TZ });
const dayFmt = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: TZ });
const nameFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long", timeZone: "UTC" });

/* ---------- Bewaren ---------- */

const pendingKey = (day: string) => `thijsfit-day-${day}`;

function loadPending(day: string): DayPatch {
  try {
    return JSON.parse(localStorage.getItem(pendingKey(day)) ?? "{}");
  } catch {
    return {};
  }
}

/** Eén dag uit de database. Wat nog niet verstuurd is, blijft op dit apparaat staan en gaat later alsnog mee. */
function useDay(day: string) {
  const [check, setCheck] = useState<DayPatch>({});
  const [week, setWeek] = useState<string[]>([]);
  const [synced, setSynced] = useState(true);
  const pending = useRef<DayPatch>({});

  const store = useCallback(() => {
    try {
      if (Object.keys(pending.current).length) localStorage.setItem(pendingKey(day), JSON.stringify(pending.current));
      else localStorage.removeItem(pendingKey(day));
    } catch {}
  }, [day]);

  const flush = useCallback(async () => {
    const patch = { ...pending.current };
    if (!Object.keys(patch).length) return;
    try {
      const r = await fetch("/api/day", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ day, patch }) });
      if (!r.ok) throw new Error(String(r.status));
      for (const k of Object.keys(patch) as (keyof DayPatch)[]) if (pending.current[k] === patch[k]) delete pending.current[k];
      store();
      setSynced(true);
    } catch {
      setSynced(false);
    }
  }, [day, store]);

  useEffect(() => {
    let cancelled = false;
    pending.current = { ...loadPending(day), ...pending.current };
    setCheck({ ...pending.current });
    fetch(`/api/day?day=${day}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { check: DayPatch; week: string[] }) => {
        if (cancelled) return;
        setCheck({ ...d.check, ...pending.current });
        setWeek(d.week);
        setSynced(true);
        void flush();
      })
      .catch(() => !cancelled && setSynced(false));
    return () => {
      cancelled = true;
    };
  }, [day, flush]);

  const save = (patch: DayPatch) => {
    pending.current = { ...pending.current, ...patch };
    store();
    setCheck((c) => ({ ...c, ...patch }));
    void flush();
  };

  return { check, week, synced, save };
}

/** De klok in Nederland. Ververst de pagina als er een nieuwe dag begint. */
function useClock(initial: string, today: string) {
  const [now, setNow] = useState(initial);
  const router = useRouter();
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(clockFmt.format(d));
      if (dayFmt.format(d) !== today) router.refresh();
    };
    const id = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, today]);
  return now;
}

/* ---------- Bouwstenen ---------- */

function TextField({ id, label, value, placeholder, onSave }: { id: string; label: string; value: string | null | undefined; placeholder: string; onSave: (v: string | null) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const v = draft.trim() || null;
    setDraft(null);
    if (v !== (value ?? null)) onSave(v);
  };
  return (
    <input
      id={id}
      className={css.text}
      aria-label={label}
      maxLength={140}
      placeholder={placeholder}
      value={draft ?? value ?? ""}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}

function Score({ label, low, high, value, onSave }: { label: string; low: string; high: string; value: number | null | undefined; onSave: (v: number | null) => void }) {
  return (
    <div className={css.score} role="group" aria-label={`${label}, 1 is ${low}, 5 is ${high}`}>
      <span className={css.question}>{label}</span>
      <span className={css.scale}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" className={value === n ? css.numOn : css.num} aria-pressed={value === n} onClick={() => onSave(value === n ? null : n)}>
            {n}
          </button>
        ))}
      </span>
      <span className={css.ends} aria-hidden="true">
        <span>{low}</span>
        <span>{high}</span>
      </span>
    </div>
  );
}

function Goal({ name, done, onToggle, children }: { name: string; done: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <li className={css.goal}>
      <button type="button" className={done ? css.tickOn : css.tick} aria-pressed={done} aria-label={`${name} ${done ? "gedaan" : "afvinken"}`} onClick={onToggle}>
        {done ? "✓" : ""}
      </button>
      <div className={css.goalBody}>
        <span className={css.goalName}>{name}</span>
        {children}
      </div>
    </li>
  );
}

/* ---------- Dagkaart ---------- */

export function DayCard({ today, now: initialNow, body, rhythm, weekDays }: { today: string; now: string; body: string; rhythm: Rhythm; weekDays: string[] }) {
  const now = useClock(initialNow, today);
  const { check, week, synced, save } = useDay(today);
  const work = isWorkday(today, rhythm);
  const upcoming = nextWorkday(today, rhythm);
  const next = useDay(upcoming);

  const { current, next: nextBlock } = nowAndNext(blocksFor(today, rhythm), now);
  const evening = minutes(now) >= minutes(rhythm.times.workEnd);
  const checked = check.energy != null && check.mood != null;
  const weekDone = weekDays.filter((d) => (d === today ? checked : week.includes(d)));
  const minimal = !!check.minimal;

  return (
    <section className={css.card} aria-labelledby="dagkaart">
      <h2 className={css.srOnly} id="dagkaart">
        Dagkaart
      </h2>
      <div className={css.now}>
        <span className={css.nowLabel}>{now} · nu</span>
        <strong className={css.nowTitle}>
          {current ? current.title : nextBlock?.id === "wake" ? "Slapen" : "Pauze"}
          {current?.end ? <span className={css.until}> tot {current.end}</span> : null}
        </strong>
        {current && <span className={css.nowRule}>{current.rule}</span>}
        {nextBlock && (
          <span className={css.nowNext}>
            Straks {nextBlock.start} · {nextBlock.title}
          </span>
        )}
      </div>

      <ul className={css.goals}>
        <Goal name="Lijf" done={!!check.bodyDone} onToggle={() => save({ bodyDone: !check.bodyDone })}>
          <span className={css.goalText}>{minimal ? "15 minuten wandelen" : body}</span>
        </Goal>
        {work && (
          <Goal name="Werk" done={!!check.workDone} onToggle={() => save({ workDone: !check.workDone })}>
            <TextField id="focus" label="Belangrijkste taak voor werkblok 1" value={check.focus} placeholder="Je belangrijkste taak vandaag" onSave={(focus) => save({ focus })} />
            {minimal && <span className={css.hint}>30 minuten is vandaag genoeg</span>}
          </Goal>
        )}
        <Goal name="Gezin" done={!!check.familyDone} onToggle={() => save({ familyDone: !check.familyDone })}>
          {minimal ? (
            <span className={css.goalText}>Samen eten zonder telefoon</span>
          ) : (
            <TextField id="family" label="Wat doe je vandaag met je gezin" value={check.family} placeholder="Eén ding dat je samen doet" onSave={(family) => save({ family })} />
          )}
        </Goal>
      </ul>

      <button type="button" className={minimal ? css.minimalOn : css.minimal} aria-pressed={minimal} onClick={() => save({ minimal: !minimal })}>
        {minimal ? "Noodversie staat aan. Telt gewoon mee." : "Loopt de dag anders? Zet de noodversie aan"}
      </button>

      {!evening || check.sleep == null ? (
        <Score label="Hoe heb je geslapen?" low="slecht" high="top" value={check.sleep} onSave={(sleep) => save({ sleep })} />
      ) : null}

      <details className={css.evening} open={evening}>
        <summary>
          <span>Avondcheck</span>
          <span className={css.state}>{checked ? "✓ ingevuld" : `vanaf ${rhythm.times.check}`}</span>
        </summary>
        <p className={css.hint}>Vink hierboven af wat gelukt is. Dan deze twee, en je bent klaar.</p>
        <Score label="Hoeveel energie had je?" low="leeg" high="vol" value={check.energy} onSave={(energy) => save({ energy })} />
        <Score label="Hoe was je stemming?" low="somber" high="goed" value={check.mood} onSave={(mood) => save({ mood })} />
        <label className={css.question} htmlFor="focus-next">
          Wat komt {nameFmt.format(new Date(`${upcoming}T12:00:00Z`))} in werkblok 1?
        </label>
        <TextField id="focus-next" label="Taak voor het volgende werkblok 1" value={next.check.focus} placeholder="Eén taak, zo concreet mogelijk" onSave={(focus) => next.save({ focus })} />
      </details>

      <p className={css.week}>
        <span className={css.dots} aria-hidden="true">
          {weekDays.map((d) => (
            <span key={d} className={weekDone.includes(d) ? css.dotOn : css.dot} />
          ))}
        </span>
        Avondcheck deze week: {weekDone.length} van 7. Vijf is genoeg.
      </p>
      {(!synced || !next.synced) && <p className={css.warn}>Alleen op dit apparaat bewaard. Zodra de database weer bereikbaar is, gaat het alsnog mee.</p>}
    </section>
  );
}

/* ---------- Ritme ---------- */

const WORKDAY_NAMES: [number, string][] = [[1, "ma"], [2, "di"], [3, "wo"], [4, "do"], [5, "vr"], [6, "za"], [0, "zo"]];

function RhythmForm({ rhythm, onDone }: { rhythm: Rhythm; onDone: () => void }) {
  const router = useRouter();
  const [draft, setDraft] = useState(rhythm);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseRhythm(draft);
    if ("error" in parsed) return setMessage(parsed.error);
    setBusy(true);
    setMessage(null);
    try {
      const r = await fetch("/api/rhythm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.rhythm) });
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(d.error);
      router.refresh();
      onDone();
    } catch (err) {
      setMessage((err instanceof Error && err.message) || "Bewaren is niet gelukt. Probeer het nog eens.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={css.form} onSubmit={submit}>
      <fieldset className={css.workdays}>
        <legend className={css.question}>Werkdagen</legend>
        {WORKDAY_NAMES.map(([d, name]) => {
          const on = draft.workdays.includes(d);
          return (
            <button key={d} type="button" className={on ? css.numOn : css.num} aria-pressed={on}
              onClick={() => setDraft({ ...draft, workdays: on ? draft.workdays.filter((x) => x !== d) : [...draft.workdays, d] })}>
              {name}
            </button>
          );
        })}
      </fieldset>
      {(Object.keys(TIME_LABELS) as TimeKey[]).map((k) => (
        <label key={k} className={css.timeRow}>
          <span>{TIME_LABELS[k]}</span>
          <input type="time" className={css.time} value={draft.times[k]} onChange={(e) => setDraft({ ...draft, times: { ...draft.times, [k]: e.target.value } })} />
        </label>
      ))}
      {message && <p className={css.warn} role="alert">{message}</p>}
      <div className={css.actions}>
        <button type="submit" className={css.primary} disabled={busy}>
          {busy ? "Bewaren…" : "Tijden bewaren"}
        </button>
        <button type="button" className={css.secondary} onClick={onDone}>
          Annuleren
        </button>
      </div>
    </form>
  );
}

export function RhythmCard({ today, now: initialNow, rhythm }: { today: string; now: string; rhythm: Rhythm }) {
  const now = useClock(initialNow, today);
  const [editing, setEditing] = useState(false);
  const blocks = blocksFor(today, rhythm);
  const { current } = nowAndNext(blocks, now);
  return (
    <section className={css.card}>
      <details className={css.rhythm}>
        <summary>
          <span>
            <span className={css.h2}>Je ritme vandaag</span>
            <span className={css.sub}>
              Op om {blocks[0].start} · licht uit om {rhythm.times.lights}
            </span>
          </span>
          <svg className={css.chevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </summary>
        <p className={css.hint}>{phaseNote(today)}</p>
        {editing ? (
          <RhythmForm rhythm={rhythm} onDone={() => setEditing(false)} />
        ) : (
          <>
            <ol className={css.blocks}>
              {blocks.map((b) => (
                <li key={b.id} className={b.id === current?.id ? css.blockNow : css.block} aria-current={b.id === current?.id ? "time" : undefined}>
                  <span className={css.blockTime}>{b.start}</span>
                  <span>
                    <strong>{b.title}</strong>
                    <span className={css.sub}>{b.rule}</span>
                  </span>
                </li>
              ))}
            </ol>
            <button type="button" className={css.secondary} onClick={() => setEditing(true)}>
              Tijden aanpassen
            </button>
          </>
        )}
      </details>
    </section>
  );
}
