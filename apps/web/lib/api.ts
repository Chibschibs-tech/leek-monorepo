const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 10 } as any });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
