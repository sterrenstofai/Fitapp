import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { nextSession, planWeek } from "@/lib/plan";
import { dayKey } from "@/lib/summary";
import { EXERCISES, SESSIONS, SHOULDER_RULES, WARMUP, sessionFromLabel } from "@/lib/workouts";

export const metadata = { title: "Training · Thijs Fit" };

async function NextUp() {
  await connection();
  const today = dayKey(new Date());
  const next = nextSession(today);
  const session = sessionFromLabel(next.label);
  return (
    <div style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <span className={ui.kicker} style={{ marginTop: 0 }}>
        Week {planWeek(today)} · volgende:
      </span>
      {session ? (
        <Link href={`/training/${SESSIONS[session][0]}`} className={ui.pill}>
          {next.label} · {next.day}
        </Link>
      ) : (
        <span className={ui.pill}>
          {next.label} · {next.day}
        </span>
      )}
    </div>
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

        <Suspense fallback={<div style={{ height: 50 }} />}>
          <NextUp />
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
