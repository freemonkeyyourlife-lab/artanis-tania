import { base44 } from "@/api/base44Client";

// Der Teaser-Modus baut aus deinen Medien automatisch einen Trailer: du sagst
// Dauer, Ton und Schnitt-Art — die Schnittfolge entsteht von selbst.

export const SCHNITT = [
  { id: "SCHNELL", label: "Schnell", hint: "kurze Schnitte, 2–3 Sekunden" },
  { id: "RUHIG", label: "Ruhig", hint: "lange Einstellungen, 5–7 Sekunden" },
  { id: "WEICH", label: "Weich", hint: "ruhige Folge, weiche Übergänge" },
  { id: "AUFBAU", label: "Aufbau", hint: "langsam rein, schnell zum Schluss" },
];

export const schnittLabel = (id) => SCHNITT.find((s) => s.id === id)?.label || "Schnitt";

// Wie lange eine Einstellung steht — je nach Schnitt-Art und Stelle im Teaser.
const slotFor = (schnitt, progress) => {
  if (schnitt === "SCHNELL") return 2500;
  if (schnitt === "RUHIG") return 6500;
  if (schnitt === "WEICH") return 5000;
  return Math.round(7000 - progress * 5500);
};

// Aus dem Material und der Dauer wird die Schnittfolge.
export function buildShots({ clips = [], dauer = 30, schnitt = "SCHNELL" }) {
  const total = Math.max(3, Number(dauer) || 30) * 1000;
  if (!clips.length) return [];
  const shots = [];
  let used = 0;
  let i = 0;
  while (used < total && i < 400) {
    const progress = used / total;
    const ms = Math.min(slotFor(schnitt, progress), total - used);
    shots.push({ ...clips[i % clips.length], ms });
    used += ms;
    i += 1;
  }
  return shots;
}

// Material aussuchen: kurz geschnitten braucht mehr Einstellungen.
export function pickClips(items = [], schnitt = "SCHNELL") {
  const usable = items.filter((i) => i && i.url);
  if (!usable.length) return [];
  const want = schnitt === "SCHNELL" ? 18 : schnitt === "RUHIG" ? 8 : 10;
  const pool = [...usable];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(want, pool.length)).map((p) => ({
    url: p.url,
    mediaType: p.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
  }));
}

export async function loadMediaPool(limit = 160) {
  const page = await base44.entities.ImageArchive.filter({}, { sort: "-created_date", limit });
  return page.items || [];
}

export async function uploadTon(file) {
  const up = await base44.integrations.Core.UploadPublicFile({ file });
  return up.file_url;
}

export async function saveTrailer({ title, ton, tonUrl, schnitt, shots }) {
  return base44.entities.Teaser.create({
    title,
    art: "SZENE",
    schnitt,
    dauer: Math.round(shots.reduce((sum, s) => sum + s.ms, 0) / 1000),
    ton: ton || "",
    tonUrl: tonUrl || "",
    clips: shots.map((s) => ({ url: s.url, mediaType: s.mediaType, ms: s.ms })),
  });
}