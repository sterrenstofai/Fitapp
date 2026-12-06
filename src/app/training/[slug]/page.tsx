import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton, TabBar } from "@/components/TabBar";
import { SetTracker } from "@/components/SetTracker";
import { SquatAnimation } from "@/components/SquatAnimation";
import ui from "@/components/ui.module.css";
import { EXERCISES, SESSIONS } from "@/lib/workouts";

export function generateStaticParams() {
  return Object.keys(EXERCISES).map((slug) => ({ slug }));
}

export default async function ExercisePage({ params }: PageProps<"/training/[slug]">) {
  const { slug } = await params;
  const ex = EXERCISES[slug];
  if (!ex) notFound();

  const session = (Object.keys(SESSIONS) as ("A" | "B")[]).find((s) => SESSIONS[s].includes(slug)) ?? "A";
  const list = SESSIONS[session];
  const index = list.indexOf(slug);
  const next = list[index + 1];
  const setCount = Number(ex.sets.match(/^(\d+)/)?.[1] ?? 3);

  return (
    <main className={ui.page}>
      <div className={ui.inner}>
        <div className={ui.top}>
          <BackButton href="/training" label="Terug naar training" />
          <span className={ui.kicker} style={{ marginTop: 0 }}>
            Kracht {session} · {index + 1} van {list.length}
          </span>
        </div>

        <span className={ui.kicker}>{ex.muscles}</span>
        <h1 className={ui.title}>{ex.name}</h1>

        <div className={ui.tiles}>
          <div className={ui.tile}>
            <span className={ui.tileLabel}>Sets × herhalingen</span>
            <span className={ui.tileValue}>{ex.sets}</span>
          </div>
          <div className={ui.tile}>
            <span className={ui.tileLabel}>Rust tussen sets</span>
            <span className={ui.tileValue}>90 s</span>
          </div>
        </div>

        <figure
          style={{
            margin: "10px 0 0",
            borderRadius: 24,
            background: "#F6F7F7",
            border: "1px solid #fff",
            overflow: "hidden",
            minHeight: ex.animated ? undefined : 0,
          }}
        >
          {ex.animated ? (
            <SquatAnimation />
          ) : (
            <p className={ui.empty} style={{ margin: 14 }}>
              Animatie voor deze oefening volgt. Volg tot die tijd de punten hieronder.
            </p>
          )}
        </figure>

        <h2 className={ui.section}>Zo doe je het</h2>
        <ol className={ui.list}>
          {ex.cues.map((c, i) => (
            <li key={c} className={ui.row} style={{ gridTemplateColumns: "28px 1fr", minHeight: 52, fontSize: 14 }}>
              <span style={{ fontFamily: "var(--font-head)", fontWeight: 500 }}>{String(i + 1).padStart(2, "0")}</span>
              {c}
            </li>
          ))}
        </ol>
        {ex.shoulder && (
          <p className={ui.note} style={{ marginTop: 10 }}>
            <strong>Schouder:</strong> {ex.shoulder}
          </p>
        )}

        <h2 className={ui.section}>Sets</h2>
        <SetTracker sets={setCount} />

        {next ? (
          <Link href={`/training/${next}`} className={ui.primary} style={{ background: "#fff", color: "#111415" }}>
            Volgende: {EXERCISES[next].name}
          </Link>
        ) : (
          <Link href="/training" className={ui.primary} style={{ background: "#fff", color: "#111415" }}>
            Training klaar · terug naar overzicht
          </Link>
        )}
      </div>
      <TabBar active="training" />
    </main>
  );
}
