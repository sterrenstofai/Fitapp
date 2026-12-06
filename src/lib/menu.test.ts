import { describe, expect, it } from "vitest";
import { WEEK_MENU, dayTotals, shoppingList, weekdayIndex } from "./menu";

describe("weekmenu", () => {
  it("heeft 7 dagen van 5 maaltijden binnen de doelen", () => {
    expect(WEEK_MENU).toHaveLength(7);
    for (const day of WEEK_MENU) {
      expect(day).toHaveLength(5);
      const t = dayTotals(day);
      expect(t.kcal).toBeGreaterThan(1900);
      expect(t.kcal).toBeLessThanOrEqual(2300);
      expect(t.protein).toBeGreaterThanOrEqual(150);
    }
  });

  it("rekent de weekdag vanaf maandag", () => {
    expect(weekdayIndex("2026-12-07")).toBe(0);
    expect(weekdayIndex("2026-12-13")).toBe(6);
  });
});

describe("boodschappenlijst", () => {
  const list = shoppingList();
  const get = (id: string) => list.find((x) => x.id === id)!;

  it("telt de hele week op en rondt af op verpakkingen", () => {
    // skyr: 4 ontbijten × 250 g = 1000 g → 3 bekers van 450 g
    expect(get("skyr")).toMatchObject({ needed: 1000, packs: 3 });
    // kwark: 7 × 200 g = 1400 g → 3 bakken van 500 g
    expect(get("kwark")).toMatchObject({ needed: 1400, packs: 3 });
    // eieren: 3 × 3 (ontbijt) + 4 × 1 (lunch) = 13 → 2 dozen
    expect(get("eieren")).toMatchObject({ needed: 13, packs: 2 });
    // bananen per stuk
    expect(get("bananen")).toMatchObject({ needed: 7, packs: 7 });
  });

  it("rekent kosten per regel uit", () => {
    const skyr = get("skyr");
    expect(skyr.cost).toBeCloseTo(3 * skyr.product.price, 2);
  });
});
