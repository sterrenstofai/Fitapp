// Weekmenu en boodschappenlijst. Voedingswaarden en prijzen zijn afgeronde schattingen.
// Prijzen: inschatting van gangbare supermarktprijzen (december 2026). Pas ze hier aan als ze afwijken.

export type Category = "Zuivel en eieren" | "Brood" | "Vlees en vis" | "Groente en fruit" | "Houdbaar" | "Diepvries" | "Voorraad";

export type Product = {
  name: string;
  category: Category;
  unit: "g" | "ml" | "stuk";
  pack: number; // inhoud van één verpakking, in `unit`
  packLabel: string; // hoe het in de winkel heet, bijv. "beker 450 g"
  price: number; // geschatte prijs per verpakking in euro
  search: string; // zoekterm voor de supermarkt
};

export const PRODUCTS = {
  skyr: { name: "Skyr naturel", category: "Zuivel en eieren", unit: "g", pack: 450, packLabel: "beker 450 g", price: 1.89, search: "skyr naturel" },
  kwark: { name: "Magere kwark", category: "Zuivel en eieren", unit: "g", pack: 500, packLabel: "bak 500 g", price: 1.29, search: "magere kwark" },
  karnemelk: { name: "Karnemelk", category: "Zuivel en eieren", unit: "ml", pack: 1000, packLabel: "pak 1 l", price: 1.09, search: "karnemelk" },
  melk: { name: "Halfvolle melk", category: "Zuivel en eieren", unit: "ml", pack: 1000, packLabel: "pak 1 l", price: 1.15, search: "halfvolle melk" },
  eieren: { name: "Eieren", category: "Zuivel en eieren", unit: "stuk", pack: 10, packLabel: "doos 10 stuks", price: 3.19, search: "eieren 10 stuks" },
  kaas: { name: "Geraspte kaas 30+", category: "Zuivel en eieren", unit: "g", pack: 175, packLabel: "zak 175 g", price: 2.49, search: "geraspte kaas 30+" },
  parmezaan: { name: "Parmezaan", category: "Zuivel en eieren", unit: "g", pack: 100, packLabel: "stuk 100 g", price: 2.99, search: "parmezaanse kaas" },
  brood: { name: "Volkorenbrood, gesneden", category: "Brood", unit: "stuk", pack: 20, packLabel: "brood ±20 sneetjes", price: 2.19, search: "volkoren brood" },
  wraps: { name: "Volkoren wraps", category: "Brood", unit: "stuk", pack: 8, packLabel: "pak 8 stuks", price: 1.99, search: "volkoren wraps" },
  kipbeleg: { name: "Kipfilet (beleg)", category: "Vlees en vis", unit: "g", pack: 100, packLabel: "pak 100 g", price: 1.69, search: "kipfilet beleg" },
  kipfilet: { name: "Kipfilet", category: "Vlees en vis", unit: "g", pack: 500, packLabel: "pak 500 g", price: 5.49, search: "kipfilet" },
  gehakt: { name: "Rundergehakt mager", category: "Vlees en vis", unit: "g", pack: 300, packLabel: "pak 300 g", price: 3.99, search: "mager rundergehakt" },
  kalkoen: { name: "Kalkoenfilet", category: "Vlees en vis", unit: "g", pack: 300, packLabel: "pak 300 g", price: 4.29, search: "kalkoenfilet" },
  bananen: { name: "Bananen", category: "Groente en fruit", unit: "stuk", pack: 1, packLabel: "per stuk", price: 0.25, search: "bananen" },
  broccoli: { name: "Broccoli", category: "Groente en fruit", unit: "g", pack: 500, packLabel: "per stuk ±500 g", price: 1.39, search: "broccoli" },
  paprika: { name: "Paprika's", category: "Groente en fruit", unit: "stuk", pack: 3, packLabel: "zak 3 stuks", price: 1.99, search: "paprika mix" },
  sperziebonen: { name: "Sperziebonen", category: "Groente en fruit", unit: "g", pack: 400, packLabel: "zak 400 g", price: 2.49, search: "sperziebonen" },
  wokgroente: { name: "Wokgroente", category: "Groente en fruit", unit: "g", pack: 400, packLabel: "zak 400 g", price: 2.29, search: "wokgroente" },
  aardappelen: { name: "Kruimige aardappelen", category: "Groente en fruit", unit: "g", pack: 1000, packLabel: "zak 1 kg", price: 1.49, search: "aardappelen" },
  zoeteaardappel: { name: "Zoete aardappel", category: "Groente en fruit", unit: "g", pack: 500, packLabel: "±500 g", price: 1.49, search: "zoete aardappel" },
  uien: { name: "Uien", category: "Groente en fruit", unit: "stuk", pack: 6, packLabel: "net ±1 kg", price: 1.19, search: "uien" },
  tomaatjes: { name: "Cherrytomaten", category: "Groente en fruit", unit: "g", pack: 250, packLabel: "bakje 250 g", price: 1.99, search: "cherrytomaten" },
  sla: { name: "Gemengde sla", category: "Groente en fruit", unit: "g", pack: 150, packLabel: "zak 150 g", price: 1.29, search: "gemengde sla" },
  havermout: { name: "Havermout", category: "Houdbaar", unit: "g", pack: 500, packLabel: "pak 500 g", price: 1.29, search: "havermout" },
  rijst: { name: "Zilvervliesrijst", category: "Houdbaar", unit: "g", pack: 1000, packLabel: "pak 1 kg", price: 2.29, search: "zilvervliesrijst" },
  pasta: { name: "Volkoren pasta", category: "Houdbaar", unit: "g", pack: 500, packLabel: "pak 500 g", price: 1.29, search: "volkoren penne" },
  mie: { name: "Volkoren mie", category: "Houdbaar", unit: "g", pack: 250, packLabel: "pak 250 g", price: 1.19, search: "volkoren mie" },
  passata: { name: "Passata", category: "Houdbaar", unit: "g", pack: 500, packLabel: "pak 500 g", price: 1.09, search: "passata" },
  kidneybonen: { name: "Kidneybonen", category: "Houdbaar", unit: "g", pack: 250, packLabel: "blik 400 g (250 g uitgelekt)", price: 0.89, search: "kidneybonen" },
  tonijn: { name: "Tonijn in water", category: "Houdbaar", unit: "stuk", pack: 1, packLabel: "blik 145 g", price: 1.79, search: "tonijn in water" },
  walnoten: { name: "Walnoten", category: "Houdbaar", unit: "g", pack: 200, packLabel: "zak 200 g", price: 3.49, search: "walnoten" },
  bessen: { name: "Blauwe bessen", category: "Diepvries", unit: "g", pack: 300, packLabel: "zak 300 g", price: 2.49, search: "blauwe bessen diepvries" },
  kabeljauw: { name: "Kabeljauwfilet", category: "Diepvries", unit: "g", pack: 400, packLabel: "zak 400 g", price: 5.99, search: "kabeljauwfilet diepvries" },
  honing: { name: "Honing", category: "Voorraad", unit: "g", pack: 350, packLabel: "pot 350 g", price: 3.29, search: "honing" },
  olijfolie: { name: "Olijfolie", category: "Voorraad", unit: "ml", pack: 500, packLabel: "fles 500 ml", price: 5.99, search: "olijfolie" },
  ketjap: { name: "Ketjap manis", category: "Voorraad", unit: "ml", pack: 250, packLabel: "fles 250 ml", price: 1.79, search: "ketjap manis" },
  whey: { name: "Whey-eiwitpoeder", category: "Voorraad", unit: "g", pack: 900, packLabel: "pot 900 g", price: 24.99, search: "whey protein" },
} satisfies Record<string, Product>;

export type ProductId = keyof typeof PRODUCTS;
type Ing = { p: ProductId; qty: number; label: string };

export type Meal = { slot: string; time: string; name: string; kcal: number; protein: number; ingredients: Ing[] };

const i = (p: ProductId, qty: number, label: string): Ing => ({ p, qty, label });

const BREAKFAST = {
  skyr: {
    slot: "Ontbijt", time: "07:30", name: "Skyr bowl", kcal: 390, protein: 33,
    ingredients: [i("skyr", 250, "250 g skyr"), i("havermout", 40, "40 g havermout"), i("bessen", 100, "100 g blauwe bessen"), i("honing", 10, "10 g honing")],
  },
  eieren: {
    slot: "Ontbijt", time: "07:30", name: "Eieren op brood", kcal: 510, protein: 35,
    ingredients: [i("eieren", 3, "3 eieren"), i("brood", 2, "2 sneetjes volkoren"), i("melk", 250, "250 ml melk")],
  },
} satisfies Record<string, Meal>;

const LUNCH = {
  brood: {
    slot: "Lunch", time: "12:30", name: "Brood met kip en ei", kcal: 590, protein: 43,
    ingredients: [i("brood", 4, "4 sneetjes volkoren"), i("kipbeleg", 60, "60 g kipfilet"), i("eieren", 1, "1 gekookt ei"), i("karnemelk", 300, "300 ml karnemelk")],
  },
  wrap: {
    slot: "Lunch", time: "12:30", name: "Wraps met tonijn", kcal: 575, protein: 54,
    ingredients: [i("wraps", 2, "2 volkoren wraps"), i("tonijn", 1, "1 blik tonijn"), i("kaas", 30, "30 g geraspte kaas"), i("sla", 40, "handje sla"), i("tomaatjes", 80, "80 g cherrytomaten"), i("karnemelk", 300, "300 ml karnemelk")],
  },
} satisfies Record<string, Meal>;

const SNACK: Meal = {
  slot: "Tussendoor", time: "15:30", name: "Shake en banaan", kcal: 225, protein: 25,
  ingredients: [i("whey", 30, "30 g whey in water"), i("bananen", 1, "1 banaan")],
};

const EVENING: Meal = {
  slot: "Avond", time: "21:00", name: "Kwark en walnoten", kcal: 200, protein: 20,
  ingredients: [i("kwark", 200, "200 g magere kwark"), i("walnoten", 15, "15 g walnoten")],
};

const DINNERS: Meal[] = [
  {
    slot: "Diner", time: "18:30", name: "Kip, rijst, broccoli", kcal: 680, protein: 47,
    ingredients: [i("kipfilet", 150, "150 g kipfilet"), i("rijst", 90, "90 g zilvervliesrijst (droog)"), i("broccoli", 150, "150 g broccoli"), i("paprika", 1, "1 paprika"), i("olijfolie", 15, "1 el olijfolie")],
  },
  {
    slot: "Diner", time: "18:30", name: "Kalkoen, aardappel, sperziebonen", kcal: 560, protein: 45,
    ingredients: [i("kalkoen", 150, "150 g kalkoenfilet"), i("aardappelen", 250, "250 g aardappelen"), i("sperziebonen", 200, "200 g sperziebonen"), i("olijfolie", 15, "1 el olijfolie")],
  },
  {
    slot: "Diner", time: "18:30", name: "Pasta bolognese", kcal: 605, protein: 44,
    ingredients: [i("gehakt", 125, "125 g mager rundergehakt"), i("pasta", 90, "90 g volkoren pasta (droog)"), i("passata", 200, "200 g passata"), i("uien", 1, "1 ui"), i("tomaatjes", 100, "100 g cherrytomaten"), i("parmezaan", 10, "10 g parmezaan")],
  },
  {
    slot: "Diner", time: "18:30", name: "Kip-wok met mie", kcal: 585, protein: 48,
    ingredients: [i("kipfilet", 150, "150 g kipfilet"), i("wokgroente", 250, "250 g wokgroente"), i("mie", 70, "70 g volkoren mie (droog)"), i("ketjap", 10, "2 tl ketjap"), i("olijfolie", 5, "1 tl olie")],
  },
  {
    slot: "Diner", time: "18:30", name: "Chili con carne", kcal: 645, protein: 44,
    ingredients: [i("gehakt", 125, "125 g mager rundergehakt"), i("kidneybonen", 125, "½ blik kidneybonen"), i("paprika", 1, "1 paprika"), i("uien", 1, "1 ui"), i("passata", 100, "100 g passata"), i("rijst", 75, "75 g zilvervliesrijst (droog)")],
  },
  {
    slot: "Diner", time: "18:30", name: "Kabeljauw, rijst, broccoli", kcal: 610, protein: 44,
    ingredients: [i("kabeljauw", 175, "175 g kabeljauw"), i("rijst", 75, "75 g zilvervliesrijst (droog)"), i("broccoli", 250, "250 g broccoli"), i("olijfolie", 15, "1 el olijfolie")],
  },
  {
    slot: "Diner", time: "18:30", name: "Ovenkip met zoete aardappel", kcal: 605, protein: 44,
    ingredients: [i("kipfilet", 150, "150 g kipfilet"), i("zoeteaardappel", 300, "300 g zoete aardappel"), i("broccoli", 200, "200 g broccoli"), i("olijfolie", 15, "1 el olijfolie")],
  },
];

export const WEEKDAYS = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];

/** Menu per weekdag (0 = maandag). Om en om skyr/brood en eieren/wraps, elke dag een ander diner. */
export const WEEK_MENU: Meal[][] = WEEKDAYS.map((_, d) => {
  const even = d % 2 === 0;
  return [even ? BREAKFAST.skyr : BREAKFAST.eieren, even ? LUNCH.brood : LUNCH.wrap, SNACK, DINNERS[d], EVENING];
});

export const dayTotals = (meals: Meal[]) =>
  meals.reduce((a, m) => ({ kcal: a.kcal + m.kcal, protein: a.protein + m.protein }), { kcal: 0, protein: 0 });

/** 0 = maandag … 6 = zondag, voor een kalenderdag "2026-12-07". */
export function weekdayIndex(day: string): number {
  return (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
}

export type ShoppingItem = {
  id: ProductId;
  product: Product;
  needed: number; // in product.unit
  packs: number;
  cost: number;
};

/** Boodschappenlijst voor de hele week: hoeveelheden opgeteld en afgerond op hele verpakkingen. */
export function shoppingList(week: Meal[][] = WEEK_MENU): ShoppingItem[] {
  const needed = new Map<ProductId, number>();
  for (const day of week) for (const meal of day) for (const ing of meal.ingredients) needed.set(ing.p, (needed.get(ing.p) ?? 0) + ing.qty);
  return [...needed].map(([id, qty]) => {
    const product: Product = PRODUCTS[id];
    const packs = Math.max(1, Math.ceil(qty / product.pack - 1e-9));
    return { id, product, needed: qty, packs, cost: Math.round(packs * product.price * 100) / 100 };
  });
}

export const CATEGORY_ORDER: Category[] = ["Groente en fruit", "Brood", "Vlees en vis", "Zuivel en eieren", "Houdbaar", "Diepvries", "Voorraad"];

export const jumboSearchUrl = (term: string) => `https://www.jumbo.com/zoeken?searchTerms=${encodeURIComponent(term)}`;

export function formatNeeded(item: ShoppingItem): string {
  const { unit } = item.product;
  if (unit === "stuk") return `${item.needed} stuks nodig`;
  if (item.needed >= 1000) return `${(item.needed / 1000).toLocaleString("nl-NL", { maximumFractionDigits: 1 })} ${unit === "g" ? "kg" : "l"} nodig`;
  return `${item.needed} ${unit} nodig`;
}
