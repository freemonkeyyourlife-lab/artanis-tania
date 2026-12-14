import { base44 } from "@/api/base44Client";

// Eine Seite aus fertigen Bausteinen. Nichts wird frei verschoben: die
// Bausteine stehen untereinander, du füllst sie und korrigierst nur.

export const BLOCK_KINDS = [
  { id: "BILD", label: "Großes Bild" },
  { id: "ZWEI", label: "Zwei Bilder" },
  { id: "TEXT", label: "Text" },
  { id: "ZITAT", label: "Zitat" },
  { id: "KNOPF", label: "Knopf" },
  { id: "STIMME", label: "Stimme" },
];

// Wohin eine Seite führen kann — als schnelle Auswahl unter Ebene 2.
export const ZIELE = [
  { label: "Videos", path: "/videos" },
  { label: "Fotos", path: "/photos" },
  { label: "Galerie", path: "/galerie" },
  { label: "Sprechstunde", path: "/therapy" },
  { label: "Chats", path: "/messages" },
  { label: "Kasse", path: "/paylinks" },
  { label: "Entdecken", path: "/explore" },
];

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `b${Date.now()}${Math.random().toString(16).slice(2)}`;

export const blankBlock = (kind) => ({
  id: newId(),
  kind,
  url: "",
  url2: "",
  text: "",
  voice: "",
  align: "center",
});

export const blankSeite = (nummer = 1) => ({
  slug: nummer === 1 ? "start" : `seite-${nummer}`,
  titel: nummer === 1 ? "Willkommen" : `Seite ${nummer}`,
  untertitel: "",
  blocks: [],
  funktion: "",
  voice: "",
  veroeffentlicht: false,
});

export const loadSeiten = async () => {
  const page = await base44.entities.SiteSeite.list({ sort: "order", limit: 100 });
  return page.items || [];
};

export const saveSeite = (seite) => {
  const data = {
    slug: seite.slug,
    titel: seite.titel,
    untertitel: seite.untertitel || "",
    blocks: seite.blocks || [],
    funktion: seite.funktion || "",
    voice: seite.voice || "",
    veroeffentlicht: !!seite.veroeffentlicht,
  };
  return seite.id
    ? base44.entities.SiteSeite.update(seite.id, data)
    : base44.entities.SiteSeite.create(data);
};

export const deleteSeite = (id) => base44.entities.SiteSeite.delete(id);

export const loadSeiteBySlug = async (slug) => {
  const page = await base44.entities.SiteSeite.filter({ slug }, { limit: 1 });
  return (page.items || [])[0] || null;
};