// Deine Vorgaben für den Teaser-Modus und die Auswahl aus der Galerie.
// Beides bleibt im Browser — du setzt es einmal, danach baut er danach.

const KEY = "artanis.teaser.vorgaben";
const SEL = "artanis.teaser.auswahl";

export const DEFAULT_VORGABEN = { dauer: 30, schnitt: "SCHNELL", ton: "" };

export function loadVorgaben() {
  try {
    return { ...DEFAULT_VORGABEN, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { ...DEFAULT_VORGABEN };
  }
}

export function saveVorgaben(vorgaben) {
  localStorage.setItem(KEY, JSON.stringify(vorgaben));
}

export function loadAuswahl() {
  try {
    const list = JSON.parse(localStorage.getItem(SEL) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

const writeAuswahl = (list) => {
  localStorage.setItem(SEL, JSON.stringify(list));
  return list;
};

export function isInAuswahl(url) {
  return loadAuswahl().some((a) => a.url === url);
}

export function toggleAuswahl(item) {
  const list = loadAuswahl();
  const exists = list.some((a) => a.url === item.url);
  if (exists) return writeAuswahl(list.filter((a) => a.url !== item.url));
  return writeAuswahl([
    ...list,
    { url: item.url, mediaType: item.mediaType === "VIDEO" ? "VIDEO" : "IMAGE", name: item.name || "" },
  ]);
}

export function clearAuswahl() {
  return writeAuswahl([]);
}