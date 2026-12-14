// Zugänge: welche E-Mail gehört zu wem. Der Name wird aus der E-Mail
// vorgeschlagen — und was du einmal bestätigt hast, merkt sich der Browser.

export const PLATFORMS = [
  "Joy",
  "ChatGPT",
  "eigene App",
  "RunPod",
  "fal.ai",
  "Hugging Face",
  "OpenRouter",
  "Stripe",
  "Telegram",
  "Sonstiges",
];

export const STATUS = [
  { id: "FUNKTIONIERT", label: "Funktioniert", cls: "bg-emerald-600/20 text-emerald-300 border-emerald-600/40" },
  { id: "TEILWEISE", label: "Teilweise", cls: "bg-amber-500/20 text-amber-200 border-amber-500/40" },
  { id: "FUNKTIONIERT_NICHT", label: "Geht nicht", cls: "bg-destructive/20 text-destructive border-destructive/40" },
  { id: "OFFEN", label: "Offen", cls: "bg-muted text-muted-foreground border-border" },
];

export const statusOf = (id) => STATUS.find((s) => s.id === id) || STATUS[3];

const KEY = "testAccessLearned";

export function learnedMap() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
}

export function learn(email, data) {
  const e = (email || "").trim().toLowerCase();
  if (!e) return;
  const map = learnedMap();
  map[e] = data;
  localStorage.setItem(KEY, JSON.stringify(map));
}

// Vorschlag: bekannte E-Mail → gespeicherte Zuordnung, sonst ein Name aus dem
// Teil vor dem @. „Lernen" heißt: was du bestätigst, kommt beim nächsten Mal sofort.
export function suggestFromEmail(email) {
  const e = (email || "").trim().toLowerCase();
  if (!e) return null;
  const known = learnedMap()[e];
  if (known) return { name: known.name || "", identity: known.identity || "", learned: true };
  const local = e.split("@")[0] || "";
  const name = local
    .replace(/[._\-+]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  return { name, identity: "", learned: false };
}

export function isJoyLink(url) {
  return /joy/i.test(url || "");
}

// „Joy einfach einlesen": aus einem Profil-Link den Namen ziehen.
export function nameFromLink(url) {
  try {
    const u = new URL(url);
    const seg = u.pathname.split("/").filter(Boolean).pop() || u.hostname.replace(/^www\./, "");
    return decodeURIComponent(seg)
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .slice(0, 60);
  } catch (e) {
    return "";
  }
}