import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, LayoutGrid, Images, Film, ArrowLeft, ArrowRight, Layers, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import { chipCls } from "@/lib/narratorUi";
import GalerieDropZone from "@/components/galerie/GalerieDropZone";
import GalerieGrid from "@/components/galerie/GalerieGrid";
import TeaserSection from "@/components/galerie/TeaserSection";
import GalerieLightbox from "@/components/galerie/GalerieLightbox";
import {
  loadGaleriePage,
  uploadGalerieFiles,
  moveGalerieItem,
  deleteGalerieItem,
  countGalerie,
} from "@/lib/meineGalerie";

const FILTERS = [
  { id: "alle", label: "Alle", icon: LayoutGrid },
  { id: "bilder", label: "Bilder", icon: Images },
  { id: "videos", label: "Videos", icon: Film },
];

export default function MeineGalerie() {
  const [filter, setFilter] = useState("alle");
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [total, setTotal] = useState(0);
  const [openIndex, setOpenIndex] = useState(null);
  const sentinel = useRef(null);

  const loadPage = useCallback(
    async (nextCursor) => {
      setLoading(true);
      try {
        const page = await loadGaleriePage({ filter, cursor: nextCursor });
        setItems((prev) => (nextCursor ? [...prev, ...page.items] : page.items));
        setCursor(page.next_cursor);
        setHasMore(page.has_more);
      } finally {
        setLoading(false);
      }
    },
    [filter]
  );

  // Erstes Blatt — und bei jedem Filterwechsel wieder von vorn.
  useEffect(() => {
    setItems([]);
    setCursor(null);
    setHasMore(true);
    loadPage(null);
  }, [loadPage]);

  useEffect(() => {
    countGalerie().then(setTotal);
  }, []);

  // Von selber weiterladen, sobald man unten ankommt.
  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && hasMore) loadPage(cursor);
      },
      { rootMargin: "600px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [cursor, hasMore, loading, loadPage]);

  const duplicates = useMemo(() => {
    const seen = new Map();
    items.forEach((i) => {
      if (i.name) seen.set(i.name, (seen.get(i.name) || 0) + 1);
    });
    return new Set([...seen.entries()].filter(([, n]) => n > 1).map(([name]) => name));
  }, [items]);

  const upload = async (files) => {
    setBusy(true);
    try {
      const created = await uploadGalerieFiles(files);
      setItems((prev) => [...created, ...prev]);
      setTotal((t) => t + created.length);
    } finally {
      setBusy(false);
    }
  };

  const move = async (id, toIndex) => {
    const from = items.findIndex((i) => i.id === id);
    if (from < 0 || from === toIndex) return;
    const list = [...items];
    const [moved] = list.splice(from, 1);
    list.splice(toIndex, 0, moved);
    setItems(list);
    const order = await moveGalerieItem(list, toIndex);
    if (typeof order === "number") {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, order } : i)));
    }
  };

  const remove = async (item) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setTotal((t) => Math.max(0, t - 1));
    await deleteGalerieItem(item.id);
  };

  return (
    <div className="w-full px-4 lg:px-10 py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Images className="w-5 h-5 text-primary" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Dein Bilderschatz</p>
          </div>
          <h1 className="font-display text-3xl text-foreground">Meine Galerie</h1>
          <p className="text-[15px] font-semibold text-muted-foreground max-w-2xl leading-relaxed">
            Alles an einem Ort: hochladen, nach unten durchscrollen bis zum Ende, am Griff in die richtige
            Reihenfolge ziehen und Unbrauchbares mit einem Klick endgültig löschen.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-4 py-2.5 rounded-full glass border-2 border-border text-[13px] font-bold text-foreground">
            {total} Stück
          </span>
          <Link
            to="/seitenbau"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn glass-btn-accent text-[14px] font-bold"
          >
            <Layers className="w-4 h-4" /> Blanko-Seite
          </Link>
          <Link
            to="/uebersicht"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn text-[14px] font-bold text-foreground"
          >
            <Boxes className="w-4 h-4" /> Baukasten
          </Link>
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn text-[14px] font-bold text-foreground"
          >
            <ArrowLeft className="w-4 h-4" /> Zurück ins Studio
          </Link>
        </div>
      </div>

      <TeaserSection />

      {/* Ganzes Profil von außen: Bilder, Chats und Text in einem Rutsch. */}
      <Link
        to="/studio?tab=grundmaterial"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl glass border-2 border-border px-5 py-4"
      >
        <span>
          <span className="block text-[14px] font-bold text-foreground">
            Ganzes Profil importieren — z. B. von JOI
          </span>
          <span className="block text-[12px] font-semibold text-muted-foreground">
            Ordner mit allen Bildern, Chat-Exporte (.txt, .json, .html) und Profiltext zusammen ablegen.
          </span>
        </span>
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-btn text-[13px] font-bold text-foreground">
          Zum Import <ArrowRight className="w-4 h-4" />
        </span>
      </Link>

      <GalerieDropZone onUpload={upload} busy={busy} />

      <div className="flex flex-wrap items-center gap-1.5 my-4">
        {FILTERS.map((f) => {
          const Icon = f.icon;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(chipCls(filter === f.id), "inline-flex items-center gap-1.5")}
            >
              <Icon className="w-3.5 h-3.5" /> {f.label}
            </button>
          );
        })}
        <span className="ml-auto text-[12px] font-semibold text-muted-foreground">
          {items.length} geladen{hasMore ? " · scrollen lädt weiter" : " · das ist das Ende"}
        </span>
      </div>

      {/* Immer lesbar, nichts erscheint erst beim Darüberfahren. */}
      <div className="flex flex-wrap gap-1.5 mb-3 text-[11px] font-bold text-muted-foreground">
        <span className="px-2.5 py-1 rounded-full bg-elevated border-2 border-border">Klick = groß ansehen</span>
        <span className="px-2.5 py-1 rounded-full bg-elevated border-2 border-border">Griff = sortieren</span>
        <span className="px-2.5 py-1 rounded-full bg-elevated border-2 border-border">Mülleimer = endgültig löschen</span>
      </div>

      {items.length === 0 && !loading ? (
        <div className="glass rounded-2xl border-2 border-border p-10 text-center">
          <p className="text-[15px] font-bold text-foreground">Hier ist noch nichts.</p>
          <p className="text-[13px] font-semibold text-muted-foreground mt-1">
            Zieh deine Bilder und Videos oben hinein — sie erscheinen sofort.
          </p>
        </div>
      ) : (
        <GalerieGrid
          items={items}
          onDelete={remove}
          onMove={move}
          duplicates={duplicates}
          onOpen={setOpenIndex}
        />
      )}

      {openIndex !== null && (
        <GalerieLightbox
          items={items}
          index={openIndex}
          onIndex={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          onDelete={(item) => {
            remove(item);
            setOpenIndex(null);
          }}
        />
      )}

      <div ref={sentinel} className="h-10" />
      {loading && (
        <div className="flex items-center justify-center gap-2 py-4 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-[13px] font-semibold">Mehr wird geladen …</span>
        </div>
      )}
    </div>
  );
}