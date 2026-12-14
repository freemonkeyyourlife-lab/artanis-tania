import { base44 } from "@/api/base44Client";

// Eine Blanko-Seite: Formen und Bilder, jede mit eigener Ebene und eigener
// Stimme. Seite für Seite wird daraus die ganze Geschichte.

export const FORMATS = {
  HOCH: { label: "Hoch", ratio: 3 / 4 },
  QUER: { label: "Quer", ratio: 16 / 9 },
  QUADRAT: { label: "Quadrat", ratio: 1 },
};

export const KINDS = [
  { id: "BILD", label: "Bild" },
  { id: "QUADRAT", label: "Quadrat" },
  { id: "RECHTECK", label: "Rechteck" },
  { id: "KREIS", label: "Kreis" },
  { id: "TEXT", label: "Text" },
];

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `e${Date.now()}${Math.random().toString(16).slice(2)}`;

export const blankElement = (kind, layer = 1) => {
  const base = { id: newId(), kind, x: 30, y: 30, w: 30, h: 30, rot: 0, layer, fixTop: false };
  if (kind === "RECHTECK") return { ...base, w: 42, h: 22 };
  if (kind === "TEXT") return { ...base, w: 60, h: 14, text: "Dein Text", fontSize: 30, color: "#f7f7f8" };
  return base;
};

export const blankPage = (nummer = 1) => ({
  nummer,
  titel: `Seite ${nummer}`,
  format: "HOCH",
  elements: [],
});

// Ebene 1 liegt unten, Ebene 3 oben. Was „immer oben“ ist (Logo), liegt über allem.
export const sortElements = (elements = []) =>
  [...elements].sort(
    (a, b) =>
      (a.fixTop ? 1 : 0) - (b.fixTop ? 1 : 0) || (a.layer || 1) - (b.layer || 1)
  );

export const loadPages = async () => {
  const page = await base44.entities.SeitenBau.list({ sort: "nummer", limit: 200 });
  return page.items || [];
};

export const savePage = (page) => {
  const data = {
    nummer: page.nummer,
    titel: page.titel,
    format: page.format,
    hintergrund: page.hintergrund || "",
    elements: page.elements || [],
    notiz: page.notiz || "",
  };
  return page.id
    ? base44.entities.SeitenBau.update(page.id, data)
    : base44.entities.SeitenBau.create(data);
};

export const deletePage = (id) => base44.entities.SeitenBau.delete(id);

// Eigene Stimme liegt privat — zum Anhören wird sie kurz freigegeben.
export const playVoice = async (fileUri) => {
  if (!fileUri) return;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
    file_uri: fileUri,
    expires_in: 600,
  });
  const audio = new Audio(signed_url);
  audio.play();
};