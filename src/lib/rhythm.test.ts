import { describe, expect, it } from "vitest";
import { DEFAULT_RHYTHM as R, blocksFor, nextWorkday, nowAndNext, parseRhythm } from "./rhythm";

const ids = (day: string) => blocksFor(day, R).map((b) => b.id);

describe("dagritme", () => {
  it("toont trainen pas vanaf de start van het plan", () => {
    expect(ids("2027-01-05")).not.toContain("train");
    expect(ids("2027-01-12")).toContain("train");
    expect(ids("2027-01-11")).not.toContain("train"); // maandag rust
  });

  it("heeft in het weekend geen werkblokken en op zondag de lange run", () => {
    expect(ids("2027-01-16")).toEqual(["wake", "family", "check", "screens", "lights"]);
    expect(ids("2027-01-17")).toEqual(["wake", "train", "prep", "family", "check", "screens", "lights"]);
  });

  it("weet wat er nu loopt, ook in de pauze en 's nachts", () => {
    const b = blocksFor("2027-01-12", R);
    expect(nowAndNext(b, "09:00").current?.id).toBe("work1");
    expect(nowAndNext(b, "10:35")).toMatchObject({ current: null, next: { id: "work2" } });
    expect(nowAndNext(b, "05:00")).toMatchObject({ current: null, next: { id: "wake" } });
    expect(nowAndNext(b, "23:30")).toMatchObject({ current: { id: "lights" }, next: null });
  });

  it("zet trainen na het werk op de juiste plek", () => {
    const late = parseRhythm({ ...R, times: { ...R.times, train: "17:00", lights: "00:15" } });
    if ("error" in late) throw new Error(late.error);
    const order = blocksFor("2027-01-12", late.rhythm).map((x) => x.id);
    expect(order.indexOf("train")).toBeGreaterThan(order.indexOf("close"));
    expect(order.at(-1)).toBe("lights");
  });

  it("slaat het weekend over voor de volgende werkdag", () => {
    expect(nextWorkday("2027-01-15", R)).toBe("2027-01-18");
  });
});
