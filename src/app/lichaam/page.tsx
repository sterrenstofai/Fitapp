import { Suspense } from "react";
import { connection } from "next/server";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { getDashboard, getWeightSeries, type WeightPoint } from "@/lib/data";

export const metadata = { title: "Lichaam · Thijs Fit" };

const nl = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const fmt = (v: number | null | undefined, unit = "") => (v === null || v === undefined ? "—" : `${nl.format(v)}${unit}`);

function WeightChart({ points }: { points: WeightPoint[] }) {
  const W = 352;
  const H = 220;
  const pad = { l: 24, r: 24, t: 40, b: 30 };
  const kgs = points.map((p) => p.kg);
  const min = Math.min(...kgs) - 0.5;
  const max = Math.max(...kgs) + 0.5;
  const x = (i: number) => pad.l + (points.length === 1 ? 0.5 : i / (points.length - 1)) * (W - pad.l - pad.r);
  const y = (kg: number) => pad.t + ((max - kg) / (max - min)) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${x(i)},${y(p.kg)}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const label = (cx: number, cy: number, text: string, bold = false) => {
    const w = text.length * 6.2 + 20;
    const lx = Math.min(Math.max(cx - w / 2, 4), W - w - 4);
    return (
      <g>
        <rect x={lx} y={cy - 34} width={w} height={24} rx={12} fill="#fff" filter="url(#ls)" />
        <text x={lx + w / 2} y={cy - 18} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="11" fontWeight={bold ? 600 : 400} fill="#111415">
          {text}
        </text>
      </g>
    );
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Gewicht van ${nl.format(first.kg)} naar ${nl.format(last.kg)} kilo`}>
      <defs>
        <filter id="ls" x="-20%" y="-40%" width="140%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000" floodOpacity="0.12" />
        </filter>
      </defs>
      <g stroke="#E8EAEA" strokeWidth="8" fill="none">
        <path d="M-10 120 L360 60" />
        <path d="M60 -10 L110 300" />
        <path d="M200 -10 L250 300" />
      </g>
      <polyline points={line} fill="none" stroke="#111415" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(0)} cy={y(first.kg)} r="6" fill="#fff" stroke="#111415" strokeWidth="3" />
      <circle cx={x(points.length - 1)} cy={y(last.kg)} r="7" fill="#111415" />
      {points.length > 1 && label(x(0), y(first.kg), `Start ${nl.format(first.kg)}`)}
      {label(x(points.length - 1), y(last.kg), `Nu ${nl.format(last.kg)}`, true)}
    </svg>
  );
}

async function Body() {
  await connection();
  const now = new Date();
  const [dash, series] = await Promise.all([getDashboard(now), getWeightSeries(now)]);
  const s = dash.status === "ok" ? dash.summary : null;
  const delta = s?.weightDelta;
  return (
    <>
      <div className={ui.tiles}>
        <div className={ui.tile}>
          <span className={ui.tileLabel}>Gewicht · 7 dagen</span>
          <span className={ui.tileValue}>
            {fmt(s?.weightAvg7, " kg")}
            {delta !== null && delta !== undefined && <small> {delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} {nl.format(Math.abs(delta))}</small>}
          </span>
        </div>
        <div className={ui.tile}>
          <span className={ui.tileLabel}>Rusthartslag</span>
          <span className={ui.tileValue}>{fmt(s?.restingHr, " bpm")}</span>
        </div>
        <div className={ui.tile}>
          <span className={ui.tileLabel}>HRV</span>
          <span className={ui.tileValue}>
            {fmt(s?.hrv, " ms")}
            {s?.hrvBaseline ? <small> gem. {s.hrvBaseline}</small> : null}
          </span>
        </div>
        <div className={ui.tile}>
          <span className={ui.tileLabel}>Slaap afgelopen nacht</span>
          <span className={ui.tileValue}>{fmt(s?.sleepHours, " u")}</span>
        </div>
      </div>

      <h2 className={ui.section}>Gewicht</h2>
      {series && series.length > 0 ? (
        <figure style={{ margin: 0, borderRadius: 24, background: "#F6F7F7", border: "1px solid #fff", overflow: "hidden" }}>
          <WeightChart points={series} />
        </figure>
      ) : (
        <p className={ui.empty}>Nog geen gewicht binnen. Weeg je elke ochtend; met een weegschaal die met Apple Health synct gaat dit vanzelf.</p>
      )}
    </>
  );
}

export default function LichaamPage() {
  return (
    <main className={ui.page}>
      <div className={ui.inner}>
        <span className={ui.kicker}>Via Apple Health</span>
        <h1 className={ui.title}>Lichaam</h1>

        <Suspense fallback={<div style={{ height: 400 }} />}>
          <Body />
        </Suspense>

        <h2 className={ui.section}>Route naar je sixpack</h2>
        <p className={ui.note}>
          Zichtbare buikspieren vragen grofweg 10–12% vet. Kijk naar je weekgemiddelde en je tailleomvang, niet naar losse dagen. Doel: 0,5–0,75 kg per week eraf.
        </p>
      </div>
      <TabBar active="lichaam" />
    </main>
  );
}
