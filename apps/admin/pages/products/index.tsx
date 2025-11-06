import { useEffect, useState } from "react";
import { fetchJson } from "../../lib/api";

type Product = {
  id: string;
  title: string;
  priceMAD: number;
  active: boolean;
  category?: { name: string } | null;
  inventory?: { stock: number; reserved: number } | null;
};

export default function Products() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchJson("/admin/products");
        setItems(data.items || []);
      } catch (e: any) {
        setError(e.message || "Error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h2>Products</h2>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && !error && (
        <table style={{ marginTop: 16, borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Title</th>
              <th align="left">Category</th>
              <th align="left">Price (MAD)</th>
              <th align="left">Stock</th>
              <th align="left">Active</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{p.category?.name || "-"}</td>
                <td>{(p.priceMAD / 100).toFixed(2)}</td>
                <td>{p.inventory ? `${p.inventory.stock} (reserved ${p.inventory.reserved})` : "-"}</td>
                <td>{p.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
