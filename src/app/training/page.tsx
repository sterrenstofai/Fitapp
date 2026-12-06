import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { getWorkoutDays } from "@/lib/data";
import { PLAN, nextSession, planWeek, sessionForDay, weekOf } from "@/lib/plan";
import { dayKey } from "@/lib/summary";
import { EXERCISES, SESSIONS, SHOULDER_RULES, WARMUP, sessionFromLabel } from "@/lib/workouts";

export const metadata = { title: "Training · Thijs Fit" };

const SHORT = ["ma", "di", "wo", "do", "vr", "za", "zo"];

async function Week() {
  await connection();
  const today = dayKey(new Date());
  // Voor de start van het plan alvast week 1 laten zien.
  const days = weekOf(today < PLAN.startDate ? PLAN.startDate : today);
  const done = await getWorkoutDays(`${days[0]}T00:00:00+01:00`);
  const next = nextSession(today);
  const nextKind = sessionFromLabel(next.label);
  const strengthDone = days.filter((d) => done.some((w) => w.day === d && /strength|kracht|functional|core/i.test(w.name))).length;

  return (
    <>
      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }} aria-label="Deze week">
        {days.map((d, i) => {
          const plan = sessionForDay(d);
          const isToday = d === today;
          const isDone = done.some((w) =>
            w.day === d && (plan.kind === "run" ? /run|hardlo/i.test(w.name) : /strength|kracht|functional|core/i.test(w.name)),
          );
          const strength = plan.kind === "A" || plan.kind === "B";
          const content = (
            <>
              <span style={{ fontSize: 11, fontWeight: isToday ? 700 : 300, color: isToday ? "#111415" : "#4A5052" }}>{SHORT[i]}</span>
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-head)",
                  fontWeight: 500,
                  fontSize: 15,
                  background: isDone ? "#111415" : plan.kind === "rest" ? "transparent" : "rgba(255,255,255,0.75)",
                  color: isDone ? "#fff" : "#111415",
                  border: isToday ? "2px solid #111415" : plan.kind === "rest" ? "1px solid #D2D5D6" : "1px solid #fff",
                }}
              >
                {isDone ? "✓" : strength ? plan.kind : plan.kind === "run" ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13 4a1 1 0 1 0 2 0 1 1 0 0 0-2 0M7 21l3-6 3 2 2-5 4 2M9 10l3-3 4 2" />
                  </svg>
                ) : (
                  ""
                )}
              </span>
            </>
          );
          const cell = { display: "flex", flexDirection: "column" as const, alignItems: "center", gap: 4, textDecoration: "none" };
          return strength ? (
            <Link key={d} href={`/training/${SESSIONS[plan.kind as "A" | "B"][0]}`} style={cell} aria-label={`${SHORT[i]}: ${plan.label}${isDone ? ", gedaan" : ""}`}>
              {content}
            </Link>
          ) : (
            <div key={d} style={cell} aria-label={`${SHORT[i]}: ${plan.label}${isDone ? ", gedaan" : ""}`}>
              {content}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span className={ui.kicker} style={{ marginTop: 0 }}>
          Week {planWeek(today)} · kracht {strengthDone}/3 · volgende:
        </span>
        {nextKind ? (
          <Link href={`/training/${SESSIONS[nextKind][0]}`} className={ui.pill}>
            {next.label} · {next.day}
          </Link>
        ) : (
          <span className={ui.pill}>
            {next.label} · {next.day}
          </span>
        )}
      </div>
    </>
  );
}

function Session({ id }: { id: "A" | "B" }) {
  return (
    <>
      <h2 className={ui.section}>Kracht {id}</h2>
      <ol className={ui.list}>
        {SESSIONS[id].map((slug, i) => {
          const ex = EXERCISES[slug];
          return (
            <li key={slug}>
              <Link href={`/training/${slug}`} className={ui.row}>
                <span className={i === 0 ? ui.numDark : ui.num}>{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className={ui.rowTitle}>{ex.name}</span>
                  <span className={ui.rowSub}>
                    {ex.sets} · {ex.muscles}
                  </span>
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4A5052" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export default function TrainingPage() {
  return (
    <main className={ui.page}>
      <div className={ui.inner}>
        <span className={ui.kicker}>Fase 1 · techniek · 3 herhalingen over</span>
        <h1 className={ui.title}>Training</h1>

        <Suspense fallback={<div style={{ height: 120 }} />}>
          <Week />
        </Suspense>

        <h2 className={ui.section}>Warming-up · 10 min</h2>
        <ol className={ui.list}>
          {WARMUP.map((w, i) => (
            <li key={w} className={ui.row} style={{ gridTemplateColumns: "28px 1fr", minHeight: 48 }}>
              <span className={ui.muted}>{i + 1}</span>
              <span style={{ fontSize: 14 }}>{w}</span>
            </li>
          ))}
        </ol>

        <Session id="A" />
        <Session id="B" />

        <h2 className={ui.section}>Hardlopen · zaterdag</h2>
        <p className={ui.note}>Rustig tempo, je moet kunnen praten. 30–40 minuten of je vaste 5 km. In het donker: hesje of lampje.</p>

        <h2 className={ui.section}>Schouder</h2>
        <ul className={ui.list}>
          {SHOULDER_RULES.map((r) => (
            <li key={r} className={ui.row} style={{ gridTemplateColumns: "1fr", minHeight: 48, fontSize: 14 }}>
              {r}
            </li>
          ))}
        </ul>
      </div>
      <TabBar active="training" />
    </main>
  );
}
