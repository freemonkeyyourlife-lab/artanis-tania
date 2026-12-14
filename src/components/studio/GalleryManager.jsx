import React, { useState, useEffect, useMemo } from "react";
import moment from "moment";
import { base44 } from "@/api/base44Client";
import { Loader2, Images } from "lucide-react";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";
import GalleryEditGrid from "@/components/studio/GalleryEditGrid";
import UniversalIngest from "@/components/studio/UniversalIngest";
import { collectImages, groupByCreator } from "@/lib/gallery";
import { loadArchiveQuellen, signQuelleUrl } from "@/lib/quelleArchive";

// Die eigene Reihenfolge der Galerie — liegt lokal auf diesem Gerät.
const ORDER_KEY = "studioGalleryOrder";

// Alle im Chat erzeugten Bilder eines Charakters auf einen Blick — sortierbar
// und endgültig löschbar.
export default function GalleryManager({ creators = [] }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("ALL");
  const [active, setActive] = useState(null);

  useEffect(() => { load(); }, []);

  const applyOrder = (list) => {
    let ids = [];
    try { ids = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]"); } catch { ids = []; }
    if (!ids.length) return list;
    const pos = new Map(ids.map((id, i) => [id, i]));
    return [...list].sort((a, b) => (pos.get(a.id) ?? 1e9) - (pos.get(b.id) ?? 1e9));
  };

  const move = (fromId, toId) => {
    const from = items.findIndex((i) => i.id === fromId);
    const to = items.findIndex((i) => i.id === toId);
    if (from < 0 || to < 0 || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    localStorage.setItem(ORDER_KEY, JSON.stringify(next.map((i) => i.id)));
  };

  // Endgültig löschen: Archiv-Eintrag oder das Bild aus seiner Chat-Nachricht.
  const removeItem = async (img) => {
    if (!window.confirm("Dieses Bild endgültig löschen? Das lässt sich nicht rückgängig machen.")) return;
    if (img.quelle) {
      await base44.entities.Quelle.delete(img.id);
    } else if (img.messageId) {
      const msg = await base44.entities.Message.get(img.messageId);
      const next = (msg.attachments || []).filter((a) => a.url !== img.url);
      await base44.entities.Message.update(img.messageId, { attachments: next });
    }
    setItems((xs) => xs.filter((x) => x.id !== img.id));
  };

  const load = async () => {
    try {
      const [convs, msgs, quellen] = await Promise.all([
        base44.entities.Conversation.list("-created_date", 500),
        base44.entities.Message.list("-created_date", 1000),
        loadArchiveQuellen(200).catch(() => []),
      ]);
      const chat = collectImages(convs, msgs, creators).map((c) => ({
        ...c,
        id: `${c.messageId || "chat"}|${c.url}`,
      }));
      const archived = [];
      for (const q of quellen) {
        if (q.kind !== "BILD" && q.kind !== "GIF") continue;
        const url = await signQuelleUrl(q);
        if (!url) continue;
        archived.push({
          id: q.id,
          quelle: true,
          url,
          label: q.kind,
          locked: false,
          creatorId: "ARCHIV",
          creatorName: "Archiv",
          userName: "",
          createdAt: q.created_date,
        });
      }
      setItems(applyOrder([...archived, ...chat]));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const groups = useMemo(() => groupByCreator(items), [items]);
  const visible = selected === "ALL" ? items : items.filter((i) => i.creatorId === selected);

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-display text-xl text-foreground mb-1">Galerie</h2>
      <p className="text-xs text-muted-foreground mb-5">
        {items.length} {items.length === 1 ? "Bild" : "Bilder"} aus allen Chats — am Griff ziehen zum Sortieren, Bild anklicken zum Vergrößern, Mülleimer zum endgültigen Löschen.
      </p>

      <div className="mb-5">
        <UniversalIngest onIngested={load} />
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
          <Images className="w-6 h-6" />
          <p className="text-sm">Noch keine Bilder erzeugt.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-5">
            <button
              onClick={() => setSelected("ALL")}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-semibold transition-colors",
                selected === "ALL" ? "bg-primary text-primary-foreground" : "bg-elevated border border-border text-muted-foreground"
              )}
            >
              Alle ({items.length})
            </button>
            {groups.map((g) => (
              <button
                key={g.id || "none"}
                onClick={() => setSelected(g.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-semibold transition-colors",
                  selected === g.id ? "bg-primary text-primary-foreground" : "bg-elevated border border-border text-muted-foreground"
                )}
              >
                {g.name} ({g.count})
              </button>
            ))}
          </div>

          <GalleryEditGrid items={visible} onOpen={setActive} onDelete={removeItem} onMove={move} />
        </>
      )}

      {active && (
        <div
          onClick={() => setActive(null)}
          className="fixed inset-0 z-50 bg-background/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl">
            <Image src={active.url} fittingType="fit" className="w-full max-h-[72vh] rounded-2xl" />
            <div className="flex items-center gap-3 mt-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground truncate">
                  {active.creatorName}{active.userName ? ` · mit ${active.userName}` : ""}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {moment(active.createdAt).format("DD.MM.YYYY, HH:mm")}{active.label ? ` · ${active.label}` : ""}
                </p>
              </div>
              <a
                href={active.url}
                target="_blank"
                rel="noreferrer"
                download
                className="px-4 py-2 rounded-full bg-elevated border border-border text-xs font-medium text-foreground"
              >
                Herunterladen
              </a>
              <button
                onClick={() => setActive(null)}
                className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}