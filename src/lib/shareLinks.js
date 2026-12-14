// Ein geteilter Link ist ein Name, den du vorher festlegst — keine lange
// Adresse mit Fragezeichen. /s/vanessa öffnet immer, für jeden, ohne Login.

export const SHARE_PRESETS = [
  { path: "/", label: "Start" },
  { path: "/videos", label: "Videos" },
  { path: "/photos", label: "Bilder" },
  { path: "/stories", label: "Storys" },
  { path: "/explore", label: "Entdecken" },
  { path: "/therapy", label: "Sprechstunde" },
  { path: "/messages", label: "Nachrichten" },
  { path: "/community", label: "Community" },
];

export const DEFAULT_STEPS = [
  { title: "Willkommen", text: "Schön, dass du da bist. Hier ist alles frei — kein Konto nötig, erst mal nur schauen." },
  { title: "So funktioniert's", text: "Du wählst, was du willst. Jeder Bereich hat seine eigene Farbe, damit du dich nicht verläufst." },
  { title: "Dein Platz", text: "Links ist dein Bereich, rechts ist der von anderen. Du kannst jederzeit zurück — nichts geht verloren." },
];

// Aus einem Namen wird eine saubere Adresse: „Einladung Vanessa" → „einladung-vanessa".
export function makeSlug(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function shareLinkUrl(slug) {
  return `${window.location.origin}/s/${slug}`;
}