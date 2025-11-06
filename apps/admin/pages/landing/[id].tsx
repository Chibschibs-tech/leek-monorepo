import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { fetchJson } from "../../lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

type Block = { id: string; type: string; props: any };

type Page = {
  id: string;
  slug: string;
  title: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: string;
  blocks: Block[];
};

const BLOCK_TYPES: { type: string; label: string; description: string }[] = [
  { type: "hero", label: "Hero banner", description: "Grand visuel avec titre, sous-titre, CTAs." },
  { type: "category-slider", label: "Category slider", description: "Pills cliquables vers vos catégories." },
  { type: "product-grid", label: "Product grid", description: "Grille de produits (catégorie + limite)." },
  { type: "image", label: "Image", description: "Image pleine largeur." },
  { type: "rich-text", label: "Texte", description: "Bloc texte pour expliquer la campagne." },
];

function createDefaultBlock(type: string): Block {
  const id = `b-${type}-${Date.now()}-${Math.round(Math.random() * 9999)}`;
  switch (type) {
    case "hero":
      return {
        id,
        type,
        props: {
          eyebrow: "Leek.ma",
          title: "Titre de campagne",
          subtitle: "Sous-titre pour expliquer l'offre.",
          primaryCta: { label: "Voir les produits", href: "/" },
        },
      };
    case "category-slider":
      return {
        id,
        type,
        props: {
          title: "Catégories en avant",
          categorySlugs: [],
        },
      };
    case "product-grid":
      return {
        id,
        type,
        props: {
          title: "Produits à découvrir",
          categorySlug: "",
          limit: 8,
        },
      };
    case "image":
      return {
        id,
        type,
        props: {
          url: "https://placehold.co/1200x400",
          alt: "Visuel campagne",
        },
      };
    case "rich-text":
      return {
        id,
        type,
        props: {
          title: "Pourquoi cette campagne ?",
          body: "Expliquez votre promesse, les conditions de l'offre, etc.",
        },
      };
    default:
      return { id, type, props: {} };
  }
}

export default function LandingEdit() {
  const router = useRouter();
  const { id } = router.query as { id: string };
  const [page, setPage] = useState<Page | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [blocksJson, setBlocksJson] = useState("");

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const data = await fetchJson(`/admin/landing-pages/${id}`);
        setPage(data);
        setBlocks(data.blocks || []);
        setBlocksJson(JSON.stringify(data.blocks || [], null, 2));
      } catch (e: any) {
        setError(e.message || "Error");
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    setBlocksJson(JSON.stringify(blocks, null, 2));
  }, [blocks]);

  const updatePageField = (field: keyof Page, value: any) => {
    if (!page) return;
    setPage({ ...page, [field]: value });
  };

  const addBlock = (type: string) => {
    setBlocks((prev) => [...prev, createDefaultBlock(type)]);
    setSelectedIndex(blocks.length);
  };

  const deleteBlock = (index: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
    if (selectedIndex === index) setSelectedIndex(null);
  };

  const moveBlock = (from: number, to: number) => {
    setBlocks((prev) => {
      const arr = [...prev];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return arr;
    });
    setSelectedIndex(to);
  };

  const onDragStart = (index: number) => {
    setDragIndex(index);
  };

  const onDrop = (index: number) => {
    if (dragIndex === null || dragIndex === index) return;
    moveBlock(dragIndex, index);
    setDragIndex(null);
  };

  const updateBlockProps = (index: number, newProps: any) => {
    setBlocks((prev) =>
      prev.map((b, i) => (i === index ? { ...b, props: { ...b.props, ...newProps } } : b)),
    );
  };

  const save = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await fetch(`${API_URL}/admin/landing-pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-role": "admin" },
        body: JSON.stringify({
          title: page.title,
          slug: page.slug,
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
          blocks,
        }),
      });
      setError(null);
    } catch (e: any) {
      setError(e.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    if (!page) return;
    try {
      await fetch(`${API_URL}/admin/landing-pages/${page.id}/publish`, {
        method: "POST",
        headers: { "x-role": "admin" },
      });
      alert("Published");
    } catch (e: any) {
      setError(e.message || "Error");
    }
  };

  const applyJson = () => {
    try {
      const parsed = JSON.parse(blocksJson || "[]");
      if (!Array.isArray(parsed)) throw new Error("Blocks JSON must be an array");
      setBlocks(parsed);
      setError(null);
    } catch (e: any) {
      setError(e.message || "Invalid JSON");
    }
  };

  const selectedBlock = selectedIndex !== null ? blocks[selectedIndex] : null;

  if (!page) return <div style={{ padding: 24 }}>Loading…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Landing page builder</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p style={{ fontSize: 12, color: "#64748B", marginBottom: 16 }}>
        Composez votre page avec des blocs (hero, slider, grille produits, texte, image), puis publiez.
        Prévisualisation publique sur <code>/lp/{page.slug}</code> une fois publiée.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1.3fr 1fr", gap: 16, alignItems: "flex-start" }}>
        {/* Left: page meta + palette */}
        <div style={{ border: "1px solid #E5E9F0", borderRadius: 12, padding: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Page</h3>
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 500 }}>Slug</label>
            <input
              value={page.slug}
              onChange={(e) => updatePageField("slug", e.target.value)}
              style={{ width: "100%", fontSize: 13, padding: 4, marginTop: 2 }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 500 }}>Titre</label>
            <input
              value={page.title}
              onChange={(e) => updatePageField("title", e.target.value)}
              style={{ width: "100%", fontSize: 13, padding: 4, marginTop: 2 }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 500 }}>SEO title</label>
            <input
              value={page.seoTitle || ""}
              onChange={(e) => updatePageField("seoTitle", e.target.value)}
              style={{ width: "100%", fontSize: 13, padding: 4, marginTop: 2 }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 500 }}>SEO description</label>
            <textarea
              value={page.seoDescription || ""}
              onChange={(e) => updatePageField("seoDescription", e.target.value)}
              style={{ width: "100%", fontSize: 13, padding: 4, marginTop: 2, minHeight: 60 }}
            />
          </div>

          <hr style={{ margin: "12px 0" }} />

          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Blocs disponibles</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {BLOCK_TYPES.map((bt) => (
              <button
                key={bt.type}
                onClick={() => addBlock(bt.type)}
                style={{
                  textAlign: "left",
                  borderRadius: 999,
                  border: "1px dashed #CBD5E1",
                  background: "#FFFFFF",
                  padding: "6px 10px",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                <div style={{ fontWeight: 500 }}>{bt.label}</div>
                <div style={{ fontSize: 11, color: "#64748B" }}>{bt.description}</div>
              </button>
            ))}
          </div>

          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button onClick={save} disabled={saving} style={{ fontSize: 13, padding: "6px 10px" }}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button onClick={publish} style={{ fontSize: 13, padding: "6px 10px" }}>
              Publish
            </button>
          </div>
        </div>

        {/* Middle: blocks list / drag & drop order */}
        <div style={{ border: "1px solid #E5E9F0", borderRadius: 12, padding: 12, minHeight: 260 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Structure de la page</h3>
            <span style={{ fontSize: 12, color: "#64748B" }}>
              Glissez-déposez pour réordonner, cliquez pour éditer.
            </span>
          </div>
          {blocks.length === 0 ? (
            <p style={{ fontSize: 13, color: "#64748B" }}>
              Aucun bloc pour le moment. Ajoutez un hero, un slider ou une grille produits à gauche.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {blocks.map((b, index) => (
                <div
                  key={b.id}
                  draggable
                  onDragStart={() => onDragStart(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDrop(index)}
                  onClick={() => setSelectedIndex(index)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 8,
                    border: index === selectedIndex ? "1px solid #3F7952" : "1px solid #E5E9F0",
                    background: index === selectedIndex ? "#ECFDF3" : "#FFFFFF",
                    cursor: "move",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 13,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {BLOCK_TYPES.find((bt) => bt.type === b.type)?.label || b.type}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>{b.id}</div>
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (index > 0) moveBlock(index, index - 1);
                      }}
                      style={{ fontSize: 11 }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (index < blocks.length - 1) moveBlock(index, index + 1);
                      }}
                      style={{ fontSize: 11 }}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Supprimer ce bloc ?")) deleteBlock(index);
                      }}
                      style={{ fontSize: 11, color: "#DC2626" }}
                    >
                      Suppr.
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: properties editor for selected block */}
        <div style={{ border: "1px solid #E5E9F0", borderRadius: 12, padding: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Propriétés du bloc</h3>
          {!selectedBlock && (
            <p style={{ fontSize: 13, color: "#64748B" }}>
              Sélectionnez un bloc dans la colonne centrale pour éditer ses propriétés.
            </p>
          )}
          {selectedBlock && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500 }}>Type</label>
                <div>{selectedBlock.type}</div>
              </div>
              {selectedBlock.type === "hero" && (
                <>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Eyebrow</label>
                    <input
                      value={selectedBlock.props.eyebrow || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { eyebrow: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Titre</label>
                    <input
                      value={selectedBlock.props.title || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { title: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Sous-titre</label>
                    <textarea
                      value={selectedBlock.props.subtitle || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { subtitle: e.target.value })}
                      style={{ width: "100%", padding: 4, minHeight: 60 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>CTA primaire – label</label>
                    <input
                      value={selectedBlock.props.primaryCta?.label || ""}
                      onChange={(e) =>
                        updateBlockProps(selectedIndex!, {
                          primaryCta: {
                            ...(selectedBlock.props.primaryCta || {}),
                            label: e.target.value,
                          },
                        })
                      }
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>CTA primaire – lien</label>
                    <input
                      value={selectedBlock.props.primaryCta?.href || ""}
                      onChange={(e) =>
                        updateBlockProps(selectedIndex!, {
                          primaryCta: {
                            ...(selectedBlock.props.primaryCta || {}),
                            href: e.target.value,
                          },
                        })
                      }
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === "category-slider" && (
                <>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Titre</label>
                    <input
                      value={selectedBlock.props.title || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { title: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Slugs de catégories (séparés par des virgules)</label>
                    <input
                      value={(selectedBlock.props.categorySlugs || []).join(",")}
                      onChange={(e) =>
                        updateBlockProps(selectedIndex!, {
                          categorySlugs: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === "product-grid" && (
                <>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Titre</label>
                    <input
                      value={selectedBlock.props.title || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { title: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Slug de catégorie (optionnel)</label>
                    <input
                      value={selectedBlock.props.categorySlug || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { categorySlug: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Nombre max de produits</label>
                    <input
                      type="number"
                      value={selectedBlock.props.limit ?? 8}
                      onChange={(e) =>
                        updateBlockProps(selectedIndex!, {
                          limit: Number(e.target.value || 0) || 0,
                        })
                      }
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === "image" && (
                <>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>URL de l'image</label>
                    <input
                      value={selectedBlock.props.url || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { url: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Texte alternatif</label>
                    <input
                      value={selectedBlock.props.alt || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { alt: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === "rich-text" && (
                <>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Titre</label>
                    <input
                      value={selectedBlock.props.title || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { title: e.target.value })}
                      style={{ width: "100%", padding: 4 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500 }}>Texte</label>
                    <textarea
                      value={selectedBlock.props.body || ""}
                      onChange={(e) => updateBlockProps(selectedIndex!, { body: e.target.value })}
                      style={{ width: "100%", padding: 4, minHeight: 100 }}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Advanced JSON mode */}
      <div style={{ marginTop: 20 }}>
        <button
          type="button"
          onClick={() => setShowJson((v) => !v)}
          style={{ fontSize: 12, padding: "4px 8px", marginBottom: 8 }}
        >
          {showJson ? "Masquer le JSON avancé" : "Afficher le JSON avancé"}
        </button>
        {showJson && (
          <div>
            <textarea
              value={blocksJson}
              onChange={(e) => setBlocksJson(e.target.value)}
              style={{ width: "100%", minHeight: 240, fontFamily: "monospace", fontSize: 12 }}
            />
            <button
              type="button"
              onClick={applyJson}
              style={{ marginTop: 6, fontSize: 12, padding: "4px 8px" }}
            >
              Appliquer le JSON aux blocs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
