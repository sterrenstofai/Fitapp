import { Suspense } from "react";
import { connection } from "next/server";
import { DayCard, RhythmCard } from "@/components/Day";
import { ExerciseBadge, ExerciseLog, FoodLog, LogProvider } from "@/components/Log";
import { ShoppingChecklist, type ShoppingGroup } from "@/components/ShoppingChecklist";
import { SquatAnimation } from "@/components/SquatAnimation";
import { readRhythm } from "@/lib/day";
import { CATEGORY_ORDER, WEEKDAYS, WEEK_MENU, dayTotals, formatNeeded, jumboSearchUrl, shoppingList, weekdayIndex, type Meal } from "@/lib/menu";
import { PLAN, hasStarted, nextSession, planWeek, runKm, sessionForDay, weekOf, type DayPlan } from "@/lib/plan";
import type { Rhythm } from "@/lib/rhythm";
import { dayKey } from "@/lib/summary";
import { SHOULDER_RULES, WARMUP, sessionExercises, setCount, videoUrl } from "@/lib/workouts";
import s from "./page.module.css";

const nl = new Intl.NumberFormat("nl-NL");
const dateFmt = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const clockFmt = new Intl.DateTimeFormat("nl-NL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: PLAN.timeZone });
const longDate = (day: string) => dateFmt.format(new Date(`${day}T12:00:00Z`));

function Chevron() {
  return (
    <svg className={s.chevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function RunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 4a1 1 0 1 0 2 0 1 1 0 0 0-2 0M7 21l3-6 3 2 2-5 4 2M9 10l3-3 4 2" />
    </svg>
  );
}

/* ---------- Training ---------- */

function ExerciseList({ session, week }: { session: "A" | "B"; week: number }) {
  return (
    <ol className={s.list}>
      {sessionExercises(session, week).map((ex, i) => {
        const sets = setCount(ex.sets);
        return (
          <li key={ex.slug}>
            <details className={s.item}>
              <summary>
                <ExerciseBadge
                  exercise={ex.slug}
                  sets={sets}
                  label={String(i + 1).padStart(2, "0")}
                  className={i === 0 ? s.badgeDark : s.badge}
                  doneClassName={s.badgeDone}
                />
                <span>
                  <span className={s.rowTitle}>{ex.name}</span>
                  <span className={s.rowSub}>
                    {ex.muscles}
                    {ex.added ? " · nieuw vanaf week 5" : ""}
                  </span>
                </span>
                <span className={s.rowSide}>{ex.sets}</span>
                <Chevron />
              </summary>
              <div className={s.body}>
                <ExerciseLog exercise={ex.slug} sets={sets} start={ex.start} bodyweight={ex.start.startsWith("Eigen")} />
                <p className={s.subhead}>Zo doe je het</p>
                <ol className={s.cues}>
                  {ex.cues.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ol>
                {ex.shoulder && (
                  <p className={s.tip}>
                    <strong>Schouder:</strong> {ex.shoulder}
                  </p>
                )}
                {ex.animated && (
                  <figure className={s.anim}>
                    <SquatAnimation />
                  </figure>
                )}
                <a className={s.video} href={videoUrl(ex)} target="_blank" rel="noopener noreferrer">
                  <span aria-hidden="true">▶</span> Voorbeelden op YouTube Shorts
                </a>
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}

function TrainingCard({ plan, today, first }: { plan: DayPlan; today: string; first?: string }) {
  if (plan.kind === "A" || plan.kind === "B") {
    const phase1 = planWeek(today) <= 4;
    return (
      <section className={s.card} aria-labelledby="training-vandaag">
        <div className={s.cardHead}>
          <h2 className={s.h2} id="training-vandaag">
            {first ? "Eerste training" : "Training"} · {plan.label}
          </h2>
          <span className={s.meta}>{first ? `${longDate(first)} · ±55 min` : "±55 min · 90 s rust tussen sets"}</span>
        </div>
        <p className={s.howto}>
          <strong>3 × 10–12</strong> betekent 3 sets van 10 tot 12 herhalingen. Eén herhaling is de beweging één keer heen en terug. Een set is
          zo&apos;n reeks achter elkaar; daarna 90 seconden rust. Kies een gewicht waarbij je na de laatste herhaling nog 3 had gekund. Tik een
          oefening open om sets af te vinken en je kilo&apos;s in te vullen.
        </p>
        <LogProvider day={today}>
        <ol className={s.list}>
          <li>
            <details className={s.item}>
              <summary>
                <span className={s.badgeEmpty}>0</span>
                <span>
                  <span className={s.rowTitle}>Warming-up</span>
                  <span className={s.rowSub}>10 minuten</span>
                </span>
                <span />
                <Chevron />
              </summary>
              <div className={s.body}>
                <ol className={s.cues}>
                  {WARMUP.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ol>
              </div>
            </details>
          </li>
        </ol>
        <ExerciseList session={plan.kind} week={planWeek(today)} />
        </LogProvider>
        <p className={s.note}>
          {phase1
            ? "Fase 1 (week 1–4): techniek. 2–3 sets en nog 3 herhalingen over."
            : "Fase 2: 3 sets, nog 1–2 herhalingen over. Haal je overal 12, ga dan iets zwaarder. Lateral raises: licht houden, alleen zonder schouderpijn."}
        </p>
      </section>
    );
  }
  const next = nextSession(today);
  return (
    <section className={s.card} aria-labelledby="training-vandaag">
      <div className={s.cardHead}>
        <h2 className={s.h2} id="training-vandaag">
          Vandaag · {plan.kind === "run" ? `${plan.label} · ${nl.format(runKm(today) ?? 0)} km` : "Rust"}
        </h2>
      </div>
      <div className={s.rest}>
        {plan.kind === "run" ? (
          <>
            <span className={s.badgeDark}>
              <RunIcon />
            </span>
            <span>
              {nl.format(runKm(today) ?? 0)} km in praattempo: je kunt hele zinnen zeggen. Wandelen tussendoor mag, zeker de eerste weken. In het
              donker een hesje of lampje.
            </span>
          </>
        ) : (
          <>
            <span className={s.badgeEmpty} />
            <span>
              Rustdag. Een wandeling is prima. Volgende: <strong>{next.label}</strong>, {next.day}.
            </span>
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- Eten ---------- */

/** Maaltijden volgen de tijden uit het ritme; tussendoor en de avondsnack houden hun vaste tijd. */
function mealTime(m: Meal, t: Rhythm["times"]): string {
  return { Ontbijt: t.breakfast, Lunch: t.lunch, Diner: t.dinner }[m.slot] ?? m.time;
}

function MealRows({ meals, times }: { meals: Meal[]; times: Rhythm["times"] }) {
  return (
    <ol className={s.list}>
      {meals.map((m) => (
        <li key={m.slot}>
          <details className={s.item}>
            <summary>
              <span className={s.badge} style={{ fontFamily: "var(--font-body)", fontSize: 11 }}>
                {mealTime(m, times)}
              </span>
              <span>
                <span className={s.rowTitle}>{m.name}</span>
                <span className={s.rowSub}>{m.slot}</span>
              </span>
              <span className={s.rowSide}>
                {m.kcal}
                <small>{m.protein} g eiwit</small>
              </span>
              <Chevron />
            </summary>
            <div className={s.body}>
              <div className={s.chips}>
                {m.ingredients.map((it) => (
                  <span key={it.label} className={s.chip}>
                    {it.label}
                  </span>
                ))}
              </div>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

function MenuCard({ idx, today, times }: { idx: number; today: string; times: Rhythm["times"] }) {
  const meals = WEEK_MENU[idx];
  const t = dayTotals(meals);
  return (
    <section className={s.card} aria-labelledby="eten-vandaag">
      <div className={s.cardHead}>
        <h2 className={s.h2} id="eten-vandaag">
          Eten vandaag
        </h2>
        <span className={s.meta}>
          ±{nl.format(t.kcal)} kcal · {t.protein} g eiwit
        </span>
      </div>
      <MealRows meals={meals} times={times} />
      <p className={s.note}>Rijst, pasta en mie weeg je droog.</p>
      <LogProvider day={today}>
        <FoodLog kcalGoal={PLAN.kcalGoal} proteinGoal={PLAN.proteinGoalG} planned={t.kcal} />
      </LogProvider>
    </section>
  );
}

/* ---------- Week ---------- */

const SHORT = ["ma", "di", "wo", "do", "vr", "za", "zo"];

function WeekCard({ days, today, times }: { days: string[]; today: string; times: Rhythm["times"] }) {
  return (
    <section className={s.card} aria-labelledby="deze-week">
      <div className={s.cardHead}>
        <h2 className={s.h2} id="deze-week">
          Deze week
        </h2>
        <span className={s.meta}>Week {planWeek(days[0])} · tik een dag open</span>
      </div>
      <ol className={s.list}>
        {days.map((d, i) => {
          const plan = sessionForDay(d);
          const meals = WEEK_MENU[i];
          const dinner = meals.find((m) => m.slot === "Diner");
          const isToday = d === today;
          const strength = plan.kind === "A" || plan.kind === "B";
          return (
            <li key={d}>
              <details className={`${s.item} ${isToday ? s.today : ""}`}>
                <summary>
                  <span className={strength ? s.badgeDark : plan.kind === "run" ? s.badge : s.badgeEmpty} aria-hidden="true">
                    {strength ? plan.kind : plan.kind === "run" ? <RunIcon /> : ""}
                  </span>
                  <span>
                    <span className={s.rowTitle}>
                      {WEEKDAYS[i]}
                      {isToday ? " · vandaag" : ""}
                    </span>
                    <span className={s.rowSub}>
                      {plan.label} · diner: {dinner?.name}
                    </span>
                  </span>
                  <span className={s.rowSide} style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 400, color: "#4a5052" }}>
                    {SHORT[i]} {Number(d.slice(8))}
                  </span>
                  <Chevron />
                </summary>
                <div className={s.body} style={{ paddingLeft: 0 }}>
                  <p className={s.subhead}>Training · {plan.label}</p>
                  {strength ? (
                    <div className={s.chips}>
                      {sessionExercises(plan.kind as "A" | "B", planWeek(d)).map((ex) => (
                        <span key={ex.slug} className={s.chip}>
                          {ex.name} · {ex.sets}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: 13, color: "#4a5052" }}>{plan.kind === "run" ? `${nl.format(runKm(d) ?? 0)} km in praattempo` : "Rust of wandelen"}</span>
                  )}
                  <p className={s.subhead}>Eten · ±{nl.format(dayTotals(meals).kcal)} kcal</p>
                  <MealRows meals={meals} times={times} />
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------- Boodschappen en basis ---------- */

function ShoppingCard() {
  const items = shoppingList();
  const groups: ShoppingGroup[] = CATEGORY_ORDER.map((category) => ({
    category,
    rows: items
      .filter((it) => it.product.category === category)
      .sort((a, b) => a.product.name.localeCompare(b.product.name, "nl"))
      .map((it) => ({
        id: it.id,
        name: it.product.name,
        detail: `${it.packs} × ${it.product.packLabel} · ${formatNeeded(it)}`,
        cost: it.cost,
        url: jumboSearchUrl(it.product.search),
        pantry: category === "Voorraad",
      })),
  })).filter((g) => g.rows.length > 0);

  return (
    <section className={s.card}>
      <details className={s.section}>
        <summary>
          <span>
            <span className={s.h2}>Boodschappen</span>
            <span className={s.rowSub}>Voor de hele week · per afdeling · afvinken</span>
          </span>
          <Chevron />
        </summary>
        <div className={s.sectionBody}>
          <ShoppingChecklist groups={groups} />
          <p className={s.note}>Prijzen zijn schattingen; aanbiedingen en huismerk maken het vaak goedkoper.</p>
        </div>
      </details>
    </section>
  );
}

function BasicsCard() {
  return (
    <section className={s.card}>
      <details className={s.section}>
        <summary>
          <span>
            <span className={s.h2}>De basis</span>
            <span className={s.rowSub}>Opbouw, schouder, eten en je doel</span>
          </span>
          <Chevron />
        </summary>
        <div className={s.sectionBody} style={{ fontSize: 14, lineHeight: 1.5 }}>
          <p className={s.subhead}>Opbouw</p>
          <ul className={s.cues}>
            <li>Week 1–4: techniek. 2–3 sets van 10–12, nog 3 herhalingen over.</li>
            <li>Week 5–12: 3 sets van 8–12, nog 1–2 over. Haal je overal 12, ga dan iets zwaarder en terug naar 8.</li>
            <li>Elke 6–8 weken een lichte week met de helft van de sets.</li>
          </ul>
          <p className={s.subhead}>Hardlopen</p>
          <ul className={s.cues}>
            <li>Woensdag kort, zondag lang. Allebei in praattempo: je kunt hele zinnen zeggen. Op je Watch is dat ongeveer 120–140 slagen per minuut.</li>
            <li>Start met 3 en 4 km. De lange run groeit met ±0,5 km per week; elke 4e week is lichter. Week 12: 5 en 8 km.</li>
            <li>Wandelpauzes zijn prima. Stuk lopen, stuk wandelen telt mee.</li>
            <li>Pijn in knie, scheen of achillespees: die week niet verder opbouwen, en houdt het aan, rust.</li>
          </ul>
          <p className={s.subhead}>Schouder</p>
          <ul className={s.cues}>
            {SHOULDER_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className={s.subhead}>Eten</p>
          <ul className={s.cues}>
            <li>
              ±{nl.format(PLAN.kcalGoal)} kcal en {PLAN.proteinGoalG} g eiwit per dag, eiwit verspreid over 3–4 momenten.
            </li>
            <li>0,5–0,75 kg per week eraf. Gaat het sneller, eet iets meer. Twee weken niets, eet 150–200 kcal minder.</li>
            <li>Slaap 7+ uur. Alcohol, frisdrank en snacks zijn de makkelijkste winst.</li>
          </ul>
          <p className={s.subhead}>Meten</p>
          <ul className={s.cues}>
            <li>Elke ochtend wegen en naar het weekgemiddelde kijken.</li>
            <li>Elke week je taille meten op navelhoogte.</li>
            <li>Zichtbare buikspieren vragen grofweg 10–12% vet. Reken in maanden, niet in weken.</li>
          </ul>
        </div>
      </details>
    </section>
  );
}

/* ---------- Pagina ---------- */

function Hero({ today, plan }: { today: string | null; plan: DayPlan | null }) {
  const date = today ? longDate(today) : "";
  if (today && !hasStarted(today)) {
    const days = Math.round((Date.parse(`${PLAN.startDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
    return (
      <header className={s.hero}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.photo} src="/hero.jpg" alt="" aria-hidden="true" />
        <div className={s.scrim} />
        <div className={s.heroInner}>
          <div className={s.heroTop}>
            <span className={s.glassPill}>Thijs Fit</span>
            <span className={s.glassPill}>Nog {days} {days === 1 ? "dag" : "dagen"}</span>
          </div>
          <div>
            <span className={s.kickerLight}>Vandaag is het {date}</span>
            <h1 className={s.title}>
              <span className={s.titleMuted}>Start · </span>
              {longDate(PLAN.startDate)}
            </h1>
          </div>
        </div>
      </header>
    );
  }
  return (
    <header className={s.hero}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.photo} src="/hero.jpg" alt="" aria-hidden="true" />
      <div className={s.scrim} />
      <div className={s.heroInner}>
        <div className={s.heroTop}>
          <span className={s.glassPill}>Thijs Fit</span>
          <span className={s.glassPill}>Doel: sixpack</span>
        </div>
        <div>
          <span className={s.kickerLight}>{date}</span>
          <h1 className={s.title}>
            <span className={s.titleMuted}>Week {today ? planWeek(today) : "–"} · </span>
            {plan ? (plan.kind === "rest" ? "Rustdag" : plan.label) : "Bouw je basis"}
          </h1>
        </div>
      </div>
    </header>
  );
}

async function Dashboard() {
  await connection();
  const now = new Date();
  const today = dayKey(now);
  const clock = clockFmt.format(now);
  const rhythm = await readRhythm();
  const started = hasStarted(today);
  const days = weekOf(started ? today : PLAN.startDate);
  const first = started ? undefined : days.find((d) => sessionForDay(d).kind !== "rest");
  const plan = sessionForDay(first ?? today);
  const body = !started
    ? "Een wandeling. De eerste training is op 12 januari"
    : plan.kind === "rest"
      ? "Rustdag, een wandeling is prima"
      : plan.kind === "run"
        ? `${plan.label}, ${nl.format(runKm(today) ?? 0)} km`
        : plan.label;

  return (
    <>
      <Hero today={today} plan={plan} />
      <div className={s.content}>
        <div className={s.column}>
          <DayCard key={today} today={today} now={clock} body={body} rhythm={rhythm} weekDays={weekOf(today)} />
          <RhythmCard today={today} now={clock} rhythm={rhythm} />
          <TrainingCard plan={plan} today={first ?? today} first={first} />
          <MenuCard idx={weekdayIndex(today)} today={today} times={rhythm.times} />
        </div>
        <div className={s.column}>
          <WeekCard days={days} today={today} times={rhythm.times} />
          <ShoppingCard />
          <BasicsCard />
        </div>
      </div>
    </>
  );
}

export default function Home() {
  return (
    <main className={s.page}>
      <Suspense fallback={<Hero today={null} plan={null} />}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
