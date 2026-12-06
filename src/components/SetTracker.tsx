"use client";

import { useState } from "react";
import ui from "./ui.module.css";

// Sets afvinken tijdens de training. Wordt nog niet opgeslagen; dat komt in de trainingsstap.
export function SetTracker({ sets }: { sets: number }) {
  const [done, setDone] = useState(0);
  const finished = done >= sets;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${sets}, minmax(0, 1fr))`, gap: 8 }}>
        {Array.from({ length: sets }, (_, i) => {
          const isDone = i < done;
          const isNext = i === done;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setDone(isDone ? i : i + 1)}
              aria-pressed={isDone}
              style={{
                height: 64,
                borderRadius: 18,
                border: isNext ? "2px solid #111415" : "1px solid #fff",
                background: isDone ? "#111415" : "rgba(255,255,255,0.6)",
                color: isDone ? "#fff" : "#111415",
                fontFamily: "inherit",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Set {i + 1}
              {isDone ? " ✓" : ""}
            </button>
          );
        })}
      </div>
      <button type="button" className={ui.primary} style={{ width: "100%" }} onClick={() => setDone(finished ? 0 : done + 1)}>
        {finished ? "Alle sets klaar · opnieuw" : `Set ${done + 1} klaar`}
        <span className={ui.muted}>{finished ? "" : "daarna 90 s rust"}</span>
      </button>
    </div>
  );
}
