// Voorbeeldmenu uit het fitplan: ±2.085 kcal en ±168 g eiwit. Waarden zijn afgerond en geschat.
export type Meal = { time: string; name: string; kcal: number; protein: number; items: string[] };

export const MENU: Meal[] = [
  {
    time: "07:30",
    name: "Skyr bowl",
    kcal: 390,
    protein: 33,
    items: ["250 g skyr naturel", "40 g havermout", "100 g blauwe bessen", "10 g honing"],
  },
  {
    time: "12:30",
    name: "Brood met kip en ei",
    kcal: 590,
    protein: 43,
    items: ["4 sneetjes volkoren", "60 g kipfilet", "1 gekookt ei", "300 ml karnemelk"],
  },
  { time: "15:30", name: "Shake en banaan", kcal: 225, protein: 25, items: ["30 g whey in water", "1 banaan"] },
  {
    time: "18:30",
    name: "Kip, rijst, groente",
    kcal: 680,
    protein: 47,
    items: ["150 g kipfilet", "90 g zilvervliesrijst (droog)", "250 g broccoli en paprika", "1 el olijfolie"],
  },
  { time: "21:00", name: "Kwark en walnoten", kcal: 200, protein: 20, items: ["200 g magere kwark", "15 g walnoten"] },
];

export const MENU_TOTAL = MENU.reduce((a, m) => ({ kcal: a.kcal + m.kcal, protein: a.protein + m.protein }), { kcal: 0, protein: 0 });
