import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getDashboard } from "@/lib/data";
import { PLAN, nextSession } from "@/lib/plan";
import { dayKey, type Summary } from "@/lib/summary";
import { TabBar } from "@/components/TabBar";
import { SESSIONS, sessionFromLabel } from "@/lib/workouts";
import styles from "./page.module.css";

const nl = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const fmt = (v: number | null, suffix = "") =>
  v === null ? "—" : `${nl.format(v)}${suffix.replace(" ", "\u00a0")}`;

const timeFmt = new Intl.DateTimeFormat("nl-NL", {
  timeZone: PLAN.timeZone,
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export default function Home() {
  return (
    <main className={styles.screen}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.photo} src="/hero.jpg" alt="" aria-hidden="true" />
      <div className={styles.scrim} />

      <div className={styles.content}>
        <div className={styles.topbar}>
          <Link href="/lichaam" className={styles.glassCircle} aria-label="Lichaam">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
          </Link>
          <Link href="/lichaam" className={styles.glassPill}>
            Doel: sixpack
          </Link>
          <Link href="/training" className={styles.glassCircle} aria-label="Trainingsschema">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <rect x="4" y="5" width="16" height="15" rx="3" />
              <path d="M4 10h16M9 3v4M15 3v4" />
            </svg>
          </Link>
        </div>

        <Suspense fallback={<DashboardSkeleton />}>
          <Dashboard />
        </Suspense>
      </div>
      <TabBar active="vandaag" />
    </main>
  );
}

async function Dashboard() {
  await connection();
  const now = new Date();
  const result = await getDashboard(now);
  const next = nextSession(dayKey(now));

  if (result.status !== "ok") {
    return (
      <>
        <Headline week={null} recovery={null} />
        <div className={styles.spacer} />
        <p className={styles.notice}>
          {result.status === "not-configured"
            ? "De database is nog niet gekoppeld. Die maakt Netlify aan bij de eerste deploy."
            : `Kon de data niet laden: ${result.message}`}
        </p>
        <NextUp label={next.label} day={next.day} />
      </>
    );
  }

  const s = result.summary;
  return (
    <>
      <Headline week={s.weekNumber} recovery={s.recovery} />
      <Stats s={s} />
      <div className={styles.spacer} />
      {!s.hasData && (
        <p className={styles.notice}>
          Nog geen data binnen. Zet in Health Auto Export de REST API-automatisering aan (zie README).
        </p>
      )}
      <Cards s={s} />
      <NextUp label={next.label} day={next.day} />
      <p className={styles.sync}>
        {result.lastSync ? `Laatste sync ${timeFmt.format(new Date(result.lastSync))}` : "Nog niet gesynchroniseerd"}
      </p>
    </>
  );
}

function Headline({ week, recovery }: { week: number | null; recovery: number | null }) {
  return (
    <div className={styles.headline}>
      <h1 className={styles.title}>
        <span className={styles.titleMuted}>Week {week ?? "–"}</span>
        <br />
        Bouw je basis.
      </h1>
      <div className={styles.scoreBubble} aria-label={recovery === null ? "Nog geen herstelscore" : `Herstelscore ${recovery}`}>
        <span className={styles.scoreValue}>{recovery ?? "—"}</span>
        <span className={styles.scoreLabel}>HERSTEL</span>
      </div>
    </div>
  );
}

function Stats({ s }: { s: Summary }) {
  const delta =
    s.weightDelta === null ? "" : ` ${s.weightDelta > 0 ? "▲" : s.weightDelta < 0 ? "▼" : "•"} ${nl.format(Math.abs(s.weightDelta))}`;
  return (
    <div className={styles.chips}>
      <Link href="/training" className={styles.chipLight}>
        Kracht {s.strengthThisWeek}/{PLAN.strengthPerWeek}
      </Link>
      <Link href="/lichaam" className={styles.chip}>
        {fmt(s.weightAvg7, " kg")}
        {delta}
      </Link>
      <span className={styles.chip}>{fmt(s.stepsToday)} stappen</span>
      <Link href="/menu" className={styles.chip}>
        {fmt(s.kcalToday)} kcal
      </Link>
    </div>
  );
}

function Cards({ s }: { s: Summary }) {
  const recoveryPos = s.recovery === null ? null : Math.min(98, Math.max(2, s.recovery));
  const proteinShare = s.proteinToday === null ? 0 : Math.min(1, s.proteinToday / PLAN.proteinGoalG);
  const ticks = 27;
  const filled = Math.round(proteinShare * ticks);

  return (
    <div className={styles.cards}>
      <Link href="/lichaam" className={styles.card}>
        <span className={styles.cardLabel}>Herstel</span>
        <div className={styles.slider}>
          <div className={styles.sliderTrack} />
          {recoveryPos !== null && <div className={styles.sliderMarker} style={{ left: `${recoveryPos}%` }} />}
        </div>
        <span className={styles.cardValue}>
          {s.recovery ?? "—"}
          <small> /100</small>
        </span>
        <span className={styles.cardFoot}>
          HRV {fmt(s.hrv)} · rust {fmt(s.restingHr)} · slaap {fmt(s.sleepHours, " u")}
        </span>
      </Link>
      <Link href="/menu" className={styles.card}>
        <span className={styles.cardLabel}>Eiwit vandaag</span>
        <div className={styles.ticks} aria-hidden="true">
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} className={i < filled ? styles.tickOn : styles.tickOff} />
          ))}
        </div>
        <span className={styles.cardValue}>
          {fmt(s.proteinToday)}
          <small>/{PLAN.proteinGoalG} g</small>
        </span>
        <span className={styles.cardFoot}>
          {fmt(s.kcalToday)} / {nl.format(PLAN.kcalGoal)} kcal
        </span>
      </Link>
    </div>
  );
}

function NextUp({ label, day }: { label: string; day: string }) {
  const session = sessionFromLabel(label);
  return (
    <Link href={session ? `/training/${SESSIONS[session][0]}` : "/training"} className={styles.nextUp}>
      <span>{label}</span>
      <span className={styles.nextDay}>{day}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <Headline week={null} recovery={null} />
      <div className={styles.spacer} />
      <div className={styles.cards}>
        <div className={`${styles.card} ${styles.loading}`} />
        <div className={`${styles.card} ${styles.loading}`} />
      </div>
      <div className={`${styles.nextUp} ${styles.loading}`} />
    </>
  );
}
