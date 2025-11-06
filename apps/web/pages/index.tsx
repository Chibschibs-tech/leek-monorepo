import { useEffect, useState } from "react";
import { fetchJson } from "../lib/api";
import { ProductCard, Pill } from "@leek/ui";

type Category = { id: string; name: string; slug: string; parentId?: string | null };
type Product = { id: string; title: string; slug: string; priceMAD: number; compareAtMAD?: number | null };

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const catData = await fetchJson("/catalog/categories");
      setCategories(catData.items || []);
      const prodData = await fetchJson("/catalog");
      setProducts(prodData.items || []);
    };
    load();
  }, []);

  const topCategories = categories.filter((c) => !c.parentId);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F8FAFC" }}>
      <header style={{ padding: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Leek</h1>
        <p style={{ color: "#64748B" }}>Vos courses fraîches, livrées à Casablanca.</p>
      </header>
      <main style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 24, overflowX: "auto" }}>
          <Pill selected={activeCategory === null} onClick={() => setActiveCategory(null) as any}>Tout</Pill>
          {topCategories.map((c) => (
            <Pill
              key={c.id}
              selected={activeCategory === c.slug}
              onClick={() => setActiveCategory(c.slug) as any}
            >
              {c.name}
            </Pill>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 20 }}>
          {products
            .filter((p) => !activeCategory || true)
            .map((p) => (
              <ProductCard
                key={p.id}
                title={p.title}
                price={`${(p.priceMAD / 100).toFixed(2)} MAD`}
                old={p.compareAtMAD ? `${(p.compareAtMAD / 100).toFixed(2)} MAD` : undefined}
              />
            ))}
        </div>
      </main>
    </div>
  );
}
