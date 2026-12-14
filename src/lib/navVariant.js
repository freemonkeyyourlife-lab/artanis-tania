const KEY = "artanis:topmenu-variant";

// Drei Versionen der Kopfzeile — dieselben drei Bereiche, dreimal anders
// aufgeteilt. Welche gilt, merkt sich das Gerät.
export const NAV_VARIANTS = [
  { id: "klapp", label: "1", title: "Drei Klappmenüs" },
  { id: "spalten", label: "2", title: "Ein Band, drei Spalten" },
  { id: "etagen", label: "3", title: "Drei Etagen" },
];

const listeners = new Set();

export function getNavVariant() {
  try {
    const v = localStorage.getItem(KEY);
    return NAV_VARIANTS.some((x) => x.id === v) ? v : "klapp";
  } catch {
    return "klapp";
  }
}

export function setNavVariant(id) {
  try { localStorage.setItem(KEY, id); } catch { /* egal */ }
  listeners.forEach((fn) => fn(id));
}

export function subscribeNavVariant(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}