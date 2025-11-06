import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchJson } from "../../lib/api";

type LandingPage = {
  id: string;
  slug: string;
  title: string;
  status: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export default function LandingList() {
  const [items, setItems] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchJson("/admin/landing-pages");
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

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/admin/landing-pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-role": "admin" },
        body: JSON.stringify({
          slug,
          title,
          blocks: [],
        }),
      });
      setSlug("");
      setTitle("");
      setCreating(false);
      await load();
    } catch (e: any) {
      setError(e.message || "Error");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Landing pages</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button onClick={() => setCreating(!creating)} style={{ marginTop: 8 }}>
        {creating ? "Cancel" : "Create new page"}
      </button>
      {creating && (
        <form onSubmit={create} style={{ marginTop: 12, marginBottom: 24 }}>
          <div>
            <label>Slug</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </div>
          <div>
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <button type="submit">Create</button>
        </form>
      )}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <table style={{ marginTop: 16, borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Title</th>
              <th align="left">Slug</th>
              <th align="left">Status</th>
              <th align="left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{p.slug}</td>
                <td>{p.status}</td>
                <td>
                  <Link href={`/landing/${p.id}`}>Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
