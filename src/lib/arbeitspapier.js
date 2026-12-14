import {
  FIXED_AREAS,
  ALWAYS_IN_MENU,
  MENU_AREA_LABEL,
  MODULE_TYPES,
  groupNavItems,
} from "@/lib/modules";
import { DEFAULT_MENU } from "@/lib/siteLayout";

// Ein Arbeitspapier über die ganze Menüführung — aus denselben Quellen, aus
// denen die Kopfzeile gebaut wird. Nichts erfunden, nichts doppelt.
const desc = (path) => MODULE_TYPES.find((m) => m.path === path)?.description || "";

const unique = (items) => {
  const seen = new Set();
  return (items || []).filter((it) => {
    if (!it || !it.path || seen.has(it.path)) return false;
    seen.add(it.path);
    return true;
  });
};

export function buildArbeitspapier(menuItems) {
  const menu = Array.isArray(menuItems) && menuItems.length ? menuItems : DEFAULT_MENU;
  const inMenu = new Set(menu.map((m) => m.path));
  const areas = [
    { id: "characters", label: FIXED_AREAS[0].label, items: FIXED_AREAS[0].items },
    {
      id: "explore",
      label: MENU_AREA_LABEL,
      items: [...menu, ...ALWAYS_IN_MENU.filter((a) => !inMenu.has(a.path))],
    },
    { id: "create", label: FIXED_AREAS[1].label, items: FIXED_AREAS[1].items },
    { id: "admin", label: FIXED_AREAS[2].label, items: FIXED_AREAS[2].items },
  ];

  const seen = new Set();
  return areas.map((area) => {
    const items = unique(area.items).filter((it) => {
      if (seen.has(it.path)) return false;
      seen.add(it.path);
      return true;
    });
    return {
      ...area,
      count: items.length,
      groups: groupNavItems(items).map((g) => ({
        label: g.label,
        items: g.items.map((it) => ({ label: it.label, path: it.path, desc: desc(it.path) })),
      })),
    };
  });
}

export const paperCount = (areas) => (areas || []).reduce((n, a) => n + a.count, 0);

const esc = (v) =>
  String(v || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Als Word-Datei: eine Tabelle je Bereich, Schlagwort als Überschrift.
export function paperToWord(areas, dateLabel) {
  const body = (areas || [])
    .map((area) => {
      const rows = area.groups
        .map(
          (g) =>
            `<tr><td colspan="3" style="background:#eee;font-weight:bold">${esc(g.label)}</td></tr>` +
            g.items
              .map(
                (it) =>
                  `<tr><td style="width:28%"><b>${esc(it.label)}</b></td>` +
                  `<td style="width:22%">${esc(it.path)}</td>` +
                  `<td>${esc(it.desc)}</td></tr>`
              )
              .join("")
        )
        .join("");
      return (
        `<h2 style="font-family:Montserrat,Arial,sans-serif">${esc(area.label)} · ${area.count} Punkte</h2>` +
        `<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;width:100%;font-family:Montserrat,Arial,sans-serif;font-size:11pt">` +
        `<tr><th align="left">Was</th><th align="left">Weg</th><th align="left">Wofür</th></tr>${rows}</table><br/>`
      );
    })
    .join("");

  return (
    `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">` +
    `<head><meta charset="utf-8"><title>Menüführung — Arbeitspapier</title></head><body>` +
    `<h1 style="font-family:Montserrat,Arial,sans-serif">Menüführung — Arbeitspapier</h1>` +
    `<p style="font-family:Montserrat,Arial,sans-serif;font-size:11pt">Stand ${esc(dateLabel)} · ${paperCount(areas)} Punkte in ${areas.length} Bereichen</p>` +
    body +
    `</body></html>`
  );
}

export function downloadWord(areas, dateLabel) {
  const blob = new Blob([paperToWord(areas, dateLabel)], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Menuefuehrung-Arbeitspapier.doc";
  a.click();
  URL.revokeObjectURL(url);
}