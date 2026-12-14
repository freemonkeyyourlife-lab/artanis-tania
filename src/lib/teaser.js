import { base44 } from "@/api/base44Client";

// Ein Teaser ist wie der Vorspann eines Films: Art, Dauer, Ton und das
// Bild oder Video dazu. Hier wird er angelegt und wieder geholt.

export const ARTEN = ["SZENE", "VIDEO", "BILD", "TON", "GESPRAECH"];

export const artLabel = (art) =>
  ({ SZENE: "Szene", VIDEO: "Video", BILD: "Bild", TON: "Ton", GESPRAECH: "Gespräch" }[art] || art);

// 95 Sekunden → 1:35
export const mmss = (sec) => {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const typeOf = (file) => {
  const t = String(file?.type || "");
  if (t.startsWith("image/")) return "IMAGE";
  if (t.startsWith("audio/")) return "AUDIO";
  return "VIDEO";
};

export async function loadTeaser() {
  const page = await base44.entities.Teaser.filter({}, { sort: "-created_date", limit: 40 });
  return page.items || [];
}

export async function createTeaser({ title, art, dauer, ton, mediaFile, tonFile }) {
  let mediaUrl = "";
  let mediaType = "VIDEO";
  if (mediaFile) {
    const up = await base44.integrations.Core.UploadPublicFile({ file: mediaFile });
    mediaUrl = up.file_url;
    mediaType = typeOf(mediaFile);
  }
  let tonUrl = "";
  if (tonFile) {
    const up = await base44.integrations.Core.UploadPublicFile({ file: tonFile });
    tonUrl = up.file_url;
  }
  return base44.entities.Teaser.create({
    title,
    art,
    dauer: Number(dauer) || 0,
    ton: ton || "",
    mediaUrl,
    mediaType,
    tonUrl,
  });
}

export async function deleteTeaser(id) {
  await base44.entities.Teaser.delete(id);
}