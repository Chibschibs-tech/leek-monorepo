import { ProductCard, Pill } from "@leek/ui";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export function HeroSection(props: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}) {
  return (
    <section
      style={{
        padding: "40px 0",
        background: "linear-gradient(135deg,#6AA684 0%,#3F7952 100%)",
        color: "#fff",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px" }}>
        {props.eyebrow && <div style={{ opacity: 0.9, fontSize: 14 }}>{props.eyebrow}</div>}
        <h1 style={{ fontSize: 36, fontWeight: 700, margin: "6px 0" }}>{props.title}</h1>
        {props.subtitle && <p style={{ maxWidth: 480, opacity: 0.9 }}>{props.subtitle}</p>}
        <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
          {props.primaryCta && (
            <a href={props.primaryCta.href}>
              <button
                style={{
                  borderRadius: 999,
                  padding: "10px 20px",
                  border: "none",
                  background: "#FFFFFF",
                  color: "#3F7952",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {props.primaryCta.label}
              </button>
            </a>
          )}
          {props.secondaryCta && (
            <a href={props.secondaryCta.href}>
              <button
                style={{
                  borderRadius: 999,
                  padding: "10px 20px",
                  border: "1px solid rgba(255,255,255,0.7)",
                  background: "transparent",
                  color: "#FFFFFF",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                {props.secondaryCta.label}
              </button>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function CategorySliderSection(props: {
  title?: string;
  categorySlugs?: string[];
}) {
  const [categories, setCategories] = useState<{ id: string; slug: string; name: string }[]>([]);

  useEffect(() => {
    const load = async () => {
      const res = await fetch(`${API_URL}/catalog/categories`);
      const json = await res.json();
      let items = json.items || [];
      if (props.categorySlugs && props.categorySlugs.length) {
        items = items.filter((c: any) => props.categorySlugs!.includes(c.slug));
      }
      setCategories(items);
    };
    load();
  }, []);

  return (
    <section style={{ padding: "24px 0" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px" }}>
        {props.title && <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 12 }}>{props.title}</h2>}
        <div style={{ display: "flex", gap: 12, overflowX: "auto" }}>
          {categories.map((c) => (
            <a key={c.id} href={`/c/${c.slug}`} style={{ textDecoration: "none" }}>
              <Pill>{c.name}</Pill>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductGridSection(props: {
  title?: string;
  categorySlug?: string;
  limit?: number;
}) {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const search = props.categorySlug ? `?category=${props.categorySlug}` : "";
      const res = await fetch(`${API_URL}/catalog${search}`);
      const json = await res.json();
      const items = (json.items || []).slice(0, props.limit || 8);
      setProducts(items);
    };
    load();
  }, [props.categorySlug, props.limit]);

  return (
    <section style={{ padding: "24px 0" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px" }}>
        {props.title && <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>{props.title}</h2>}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: 16,
          }}
        >
          {products.map((p) => (
            <ProductCard
              key={p.id}
              title={p.title}
              price={`${(p.priceMAD / 100).toFixed(2)} MAD`}
              old={p.compareAtMAD ? `${(p.compareAtMAD / 100).toFixed(2)} MAD` : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ImageSection(props: { url: string; alt?: string }) {
  return (
    <section style={{ padding: "24px 0" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px" }}>
        <img src={props.url} alt={props.alt || ""} style={{ width: "100%", borderRadius: 24 }} />
      </div>
    </section>
  );
}

export function RichTextSection(props: { title?: string; body?: string }) {
  return (
    <section style={{ padding: "24px 0" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px" }}>
        {props.title && <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 8 }}>{props.title}</h2>}
        {props.body && <p style={{ lineHeight: 1.5 }}>{props.body}</p>}
      </div>
    </section>
  );
}
