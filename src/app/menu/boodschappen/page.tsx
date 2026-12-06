import { MenuTabs } from "@/components/MenuTabs";
import { ShoppingChecklist, type ShoppingGroup } from "@/components/ShoppingChecklist";
import { TabBar } from "@/components/TabBar";
import ui from "@/components/ui.module.css";
import { CATEGORY_ORDER, formatNeeded, jumboSearchUrl, shoppingList } from "@/lib/menu";

export const metadata = { title: "Boodschappen · Thijs Fit" };

export default function ShoppingPage() {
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
    <main className={ui.page}>
      <div className={ui.inner}>
        <span className={ui.kicker}>Voor het hele weekmenu · per afdeling</span>
        <h1 className={ui.title}>Boodschappen</h1>
        <MenuTabs active="boodschappen" />
        <ShoppingChecklist groups={groups} />
        <p className={ui.note} style={{ marginTop: 10 }}>
          Prijzen zijn schattingen van gangbare supermarktprijzen; aanbiedingen en huismerk maken het vaak goedkoper. Met de Jumbo-knop zoek je het product op in hun webshop.
        </p>
      </div>
      <TabBar active="menu" />
    </main>
  );
}
