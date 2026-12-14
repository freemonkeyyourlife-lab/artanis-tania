// Bereichsfarben: jeder Bereich bekommt seine eigene Farbe, damit man sofort
// sieht, wo man ist — Bronze, Gold, Gelb, Blau, Violett, Grün. Der Godmode
// bleibt bewusst in Bronze, damit er sich klar vom Nutzerbereich abhebt.
export const AREA_ORDER = ["bronze", "gold", "gelb", "blau", "violett", "gruen"];

export const AREA_THEMES = {
  bronze: {
    label: "Bronze",
    band: "from-amber-900/40 via-amber-800/20 to-transparent",
    text: "text-amber-300",
    border: "border-amber-700/50",
    dot: "bg-amber-700",
    chip: "bg-amber-700/15 text-amber-200 border-amber-700/40",
  },
  gold: {
    label: "Gold",
    band: "from-amber-500/25 via-amber-400/10 to-transparent",
    text: "text-amber-200",
    border: "border-amber-500/40",
    dot: "bg-amber-400",
    chip: "bg-amber-400/15 text-amber-100 border-amber-500/40",
  },
  gelb: {
    label: "Gelb",
    band: "from-yellow-300/20 via-yellow-300/5 to-transparent",
    text: "text-yellow-200",
    border: "border-yellow-400/40",
    dot: "bg-yellow-300",
    chip: "bg-yellow-300/15 text-yellow-100 border-yellow-400/40",
  },
  blau: {
    label: "Blau",
    band: "from-sky-500/25 via-sky-500/10 to-transparent",
    text: "text-sky-300",
    border: "border-sky-500/40",
    dot: "bg-sky-500",
    chip: "bg-sky-500/15 text-sky-200 border-sky-500/40",
  },
  violett: {
    label: "Violett",
    band: "from-violet-500/25 via-violet-500/10 to-transparent",
    text: "text-violet-300",
    border: "border-violet-500/40",
    dot: "bg-violet-500",
    chip: "bg-violet-500/15 text-violet-200 border-violet-500/40",
  },
  gruen: {
    label: "Grün",
    band: "from-emerald-500/25 via-emerald-500/10 to-transparent",
    text: "text-emerald-300",
    border: "border-emerald-500/40",
    dot: "bg-emerald-500",
    chip: "bg-emerald-500/15 text-emerald-200 border-emerald-500/40",
  },
};