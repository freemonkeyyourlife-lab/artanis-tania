import { base44 } from "@/api/base44Client";

// Alles, was mit der großen Galerie zu tun hat: seitenweise laden, hochladen,
// den Platz merken und endgültig löschen. Der Platz (order) ist eine Zahl —
// kleiner heißt weiter oben. Neue Sachen bekommen einen negativen Zeitstempel,
// damit sie oben stehen.

const PAGE = 60;

const isVideo = (file) => String(file?.type || "").startsWith("video/");

const queryFor = (filter) => {
  if (filter === "videos") return { mediaType: "VIDEO" };
  if (filter === "bilder") return { mediaType: { $ne: "VIDEO" } };
  return {};
};

const orderOf = (item) =>
  typeof item?.order === "number" ? item.order : -Date.parse(item?.created_date || 0);

// Ein Blatt voll Bilder — der Cursor kommt vom vorigen Blatt.
export async function loadGaleriePage({ filter = "alle", cursor = null } = {}) {
  const page = await base44.entities.ImageArchive.filter(queryFor(filter), {
    sort: "order",
    limit: PAGE,
    ...(cursor ? { cursor } : {}),
  });
  const items = await ensureOrder(page.items || []);
  return { items, next_cursor: page.next_cursor || null, has_more: !!page.has_more };
}

// Alte Bilder haben noch keinen Platz. Sie bekommen ihn einmalig aus ihrem
// Datum — danach bleibt die Reihenfolge stabil.
async function ensureOrder(items) {
  const missing = items.filter((i) => typeof i.order !== "number");
  if (!missing.length) return items;
  const patch = missing.map((i) => ({ id: i.id, order: orderOf(i) }));
  await base44.entities.ImageArchive.bulkUpdate(patch);
  const byId = new Map(patch.map((p) => [p.id, p.order]));
  return items.map((i) => (byId.has(i.id) ? { ...i, order: byId.get(i.id) } : i));
}

// Hochladen — Bilder und Videos, öffentlich abrufbar.
export async function uploadGalerieFiles(files) {
  const created = [];
  let stamp = Date.now();
  for (const file of files) {
    const res = await base44.integrations.Core.UploadPublicFile({ file });
    const rec = await base44.entities.ImageArchive.create({
      name: file.name || "Bild",
      url: res.file_url,
      mediaType: isVideo(file) ? "VIDEO" : "IMAGE",
      order: -stamp,
    });
    created.push(rec);
    stamp += 1;
  }
  return created;
}

// Nach dem Ziehen: der neuen Nachbarschaft einen Platz dazwischen geben.
export async function moveGalerieItem(list, index) {
  const item = list[index];
  if (!item?.id) return null;
  const prev = list[index - 1];
  const next = list[index + 1];
  let order;
  if (prev && next) order = (orderOf(prev) + orderOf(next)) / 2;
  else if (prev) order = orderOf(prev) - 1000;
  else if (next) order = orderOf(next) + 1000;
  else order = -Date.now();
  await base44.entities.ImageArchive.update(item.id, { order });
  return order;
}

export async function deleteGalerieItem(id) {
  await base44.entities.ImageArchive.delete(id);
}

export async function countGalerie() {
  return base44.entities.ImageArchive.count({}).catch(() => 0);
}