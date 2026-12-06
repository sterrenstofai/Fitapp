// Parser voor de JSON die Health Auto Export naar een REST API stuurt.
// Vorm: { data: { metrics: [{ name, units, data: [{ date, qty, source, ... }] }], workouts: [...] } }
// Datums komen als "yyyy-MM-dd HH:mm:ss Z", bijv. "2024-02-06 14:30:00 -0800".

export type MetricRow = {
  name: string;
  units: string | null;
  recorded_at: string;
  qty: number | null;
  source: string;
  data: Record<string, unknown>;
};

export type WorkoutRow = {
  id: string;
  name: string;
  start_at: string;
  end_at: string | null;
  duration_s: number | null;
  active_energy_kcal: number | null;
  distance_km: number | null;
  avg_heart_rate: number | null;
  data: Record<string, unknown>;
};

export type ParsedPayload = {
  metrics: MetricRow[];
  workouts: WorkoutRow[];
  metricNames: string[];
  skipped: number;
};

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

const num = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
};

/** "2024-02-06 14:30:00 -0800" → "2024-02-06T14:30:00-08:00". ISO-strings blijven heel. */
export function parseHaeDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const s = value.trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*([+-])(\d{2}):?(\d{2})$/);
  let iso: string;
  if (m) {
    const time = m[2].length === 5 ? `${m[2]}:00` : m[2];
    iso = `${m[1]}T${time}${m[3]}${m[4]}:${m[5]}`;
  } else {
    iso = s;
  }
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Een getal met eenheid ({ qty, units }) of een kaal getal. */
function quantity(v: unknown): { qty: number | null; units: string | null } {
  if (isObj(v)) return { qty: num(v.qty), units: typeof v.units === "string" ? v.units : null };
  return { qty: num(v), units: null };
}

function toKcal(qty: number | null, units: string | null): number | null {
  if (qty === null) return null;
  if (units && units.toLowerCase() === "kj") return qty / 4.184;
  return qty;
}

function toKm(qty: number | null, units: string | null): number | null {
  if (qty === null) return null;
  const u = (units ?? "km").toLowerCase();
  if (u === "mi") return qty * 1.609344;
  if (u === "m") return qty / 1000;
  return qty;
}

/** Hoofdwaarde van een meting: qty, of bij hartslag het gemiddelde, of bij slaap de totale slaap. */
function mainQty(entry: Obj): number | null {
  return (
    num(entry.qty) ??
    num(entry.Avg) ??
    num(entry.avg) ??
    num(entry.totalSleep) ??
    num(entry.asleep) ??
    null
  );
}

function entryDate(entry: Obj): string | null {
  return parseHaeDate(entry.date) ?? parseHaeDate(entry.sleepStart) ?? parseHaeDate(entry.startDate) ?? null;
}

export function parsePayload(body: unknown): ParsedPayload {
  const root = isObj(body) && isObj(body.data) ? body.data : isObj(body) ? body : {};
  const metrics: MetricRow[] = [];
  const workouts: WorkoutRow[] = [];
  const names = new Set<string>();
  let skipped = 0;

  const rawMetrics = Array.isArray(root.metrics) ? root.metrics : [];
  for (const metric of rawMetrics) {
    if (!isObj(metric) || typeof metric.name !== "string") {
      skipped++;
      continue;
    }
    names.add(metric.name);
    const units = typeof metric.units === "string" ? metric.units : null;
    const entries = Array.isArray(metric.data) ? metric.data : [];
    for (const entry of entries) {
      if (!isObj(entry)) {
        skipped++;
        continue;
      }
      const recorded_at = entryDate(entry);
      if (!recorded_at) {
        skipped++;
        continue;
      }
      metrics.push({
        name: metric.name,
        units,
        recorded_at,
        qty: mainQty(entry),
        source: typeof entry.source === "string" ? entry.source : "",
        data: entry,
      });
    }
  }

  const rawWorkouts = Array.isArray(root.workouts) ? root.workouts : [];
  for (const w of rawWorkouts) {
    if (!isObj(w)) {
      skipped++;
      continue;
    }
    const start_at = parseHaeDate(w.start);
    if (!start_at) {
      skipped++;
      continue;
    }
    const name = typeof w.name === "string" ? w.name : "Workout";
    const id = typeof w.id === "string" && w.id ? w.id : `${name}-${start_at}`;
    const energy = quantity(w.activeEnergyBurned ?? w.activeEnergy);
    const distance = quantity(w.distance);
    const hr = isObj(w.heartRate) && isObj(w.heartRate.avg) ? quantity(w.heartRate.avg) : quantity(w.avgHeartRate);
    workouts.push({
      id,
      name,
      start_at,
      end_at: parseHaeDate(w.end),
      duration_s: num(w.duration),
      active_energy_kcal: toKcal(energy.qty, energy.units),
      distance_km: toKm(distance.qty, distance.units),
      avg_heart_rate: hr.qty,
      data: w,
    });
  }

  return { metrics: dedupe(metrics), workouts, metricNames: [...names].sort(), skipped };
}

/** Binnen één batch mag dezelfde (naam, tijd, bron) maar één keer voorkomen, anders weigert de upsert. */
function dedupe(rows: MetricRow[]): MetricRow[] {
  const map = new Map<string, MetricRow>();
  for (const r of rows) map.set(`${r.name}|${r.recorded_at}|${r.source}`, r);
  return [...map.values()];
}
