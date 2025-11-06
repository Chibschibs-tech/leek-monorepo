import { useEffect, useState } from "react";
import { fetchJson } from "../../lib/api";

type PaymentMethod = {
  id: string;
  code: string;
  label: string;
  enabled: boolean;
  sortOrder: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export default function PaymentMethods() {
  const [items, setItems] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await fetchJson("/admin/payment-methods");
      setItems(data.items || []);
    } catch (e: any) {
      setError(e.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id: string, enabled: boolean) => {
    try {
      await fetch(`${API_URL}/admin/payment-methods/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-role": "admin" },
        body: JSON.stringify({ enabled }),
      });
      await load();
    } catch (e: any) {
      setError(e.message || "Error");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Payment Methods</h2>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && !error && (
        <table style={{ marginTop: 16, borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Code</th>
              <th align="left">Label</th>
              <th align="left">Enabled</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id}>
                <td>{m.code}</td>
                <td>{m.label}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={m.enabled}
                    onChange={(e) => toggle(m.id, e.target.checked)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
