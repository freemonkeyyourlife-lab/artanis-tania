import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Save, ChevronLeft, ChevronRight, Trash2, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  KINDS,
  FORMATS,
  blankElement,
  blankPage,
  loadPages,
  savePage,
  deletePage,
} from "@/lib/seitenBau";
import SeitenCanvas from "@/components/seitenbau/SeitenCanvas";
import SeitenInspector from "@/components/seitenbau/SeitenInspector";
import BildWaehlen from "@/components/seitenbau/BildWaehlen";

// Eine Seite nach der anderen: links die Bausteine, in der Mitte das Blatt,
// rechts Ebene, Bild, Text und Stimme. Speichern, dann die nächste Seite.
export default function SeitenBau() {
  const [pages, setPages] = useState([]);
  const [draft, setDraft] = useState(blankPage(1));
  const [selectedId, setSelectedId] = useState(null);
  const [pickOpen, setPickOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPages()
      .then((list) => {
        setPages(list);
        if (list.length) setDraft(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const index = useMemo(() => pages.findIndex((p) => p.id === draft.id), [pages, draft.id]);
  const selected = draft.elements?.find((e) => e.id === selectedId) || null;

  const add = (kind) => {
    const el = blankElement(kind, 1);
    setDraft((d) => ({ ...d, elements: [...(d.elements || []), el] }));
    setSelectedId(el.id);
    if (kind === "BILD") setPickOpen(true);
  };

  const patch = (id, changes) =>
    setDraft((d) => ({
      ...d,
      elements: (d.elements || []).map((e) => (e.id === id ? { ...e, ...changes } : e)),
    }));

  const remove = (id) => {
    setDraft((d) => ({ ...d, elements: (d.elements || []).filter((e) => e.id !== id) }));
    setSelectedId(null);
  };

  const save = async () => {
    setSaving(true);
    try {
      const saved = await savePage(draft);
      const list = await loadPages();
      setPages(list);
      setDraft(list.find((p) => p.id === saved.id) || saved);
    } finally {
      setSaving(false);
    }
  };

  const go = (i) => {
    if (i < 0 || i >= pages.length) return;
    setDraft(pages[i]);
    setSelectedId(null);
  };

  const addPage = () => {
    const nummer = pages.length ? Math.max(...pages.map((p) => p.nummer || 0)) + 1 : 1;
    setDraft(blankPage(nummer));
    setSelectedId(null);
  };

  const removePage = async () => {
    if (!draft.id) return;
    await deletePage(draft.id);
    const list = await loadPages();
    setPages(list);
    setDraft(list[0] || blankPage(1));
    setSelectedId(null);
  };

  if (loading)
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-foreground">Blanko-Seite</h1>
          <p className="text-[13px] font-semibold text-muted-foreground">
            Baustein hinzufügen, ziehen, drehen, Ebene wählen, einsprechen. Dann speichern und die nächste Seite.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => go(index - 1)} disabled={index <= 0} className="glass-btn rounded-full p-2 text-foreground disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[12px] font-bold text-muted-foreground">
            {index >= 0 ? `Seite ${index + 1} von ${pages.length}` : `Neu · Seite ${draft.nummer}`}
          </span>
          <button onClick={() => go(index + 1)} disabled={index < 0 || index >= pages.length - 1} className="glass-btn rounded-full p-2 text-foreground disabled:opacity-40">
            <ChevronRight className="h-4 w-4" />
          </button>
          <Link to="/uebersicht" className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground">
            <Boxes className="h-3.5 w-3.5" /> Baukasten
          </Link>
          <button onClick={addPage} className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground">
            <Plus className="h-3.5 w-3.5" /> Neue Seite
          </button>
          <button onClick={save} className="inline-flex items-center gap-1.5 rounded-full glass-btn glass-btn-accent px-4 py-2 text-[12px] font-bold">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Speichern
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[190px_1fr_260px]">
        <div className="space-y-2">
          <input
            value={draft.titel || ""}
            onChange={(e) => setDraft((d) => ({ ...d, titel: e.target.value }))}
            placeholder="Titel der Seite"
            className="w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-[13px] font-bold text-foreground"
          />
          <div className="flex gap-1">
            {Object.entries(FORMATS).map(([k, f]) => (
              <button
                key={k}
                onClick={() => setDraft((d) => ({ ...d, format: k }))}
                className={cn(
                  "flex-1 rounded-full px-2 py-1.5 text-[11px] font-bold",
                  draft.format === k ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="pt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Bausteine</p>
          {KINDS.map((k) => (
            <button
              key={k.id}
              onClick={() => add(k.id)}
              className="w-full rounded-xl glass-btn px-3 py-2 text-left text-[13px] font-bold text-foreground"
            >
              {k.label}
            </button>
          ))}

          {draft.id && (
            <button onClick={removePage} className="inline-flex items-center gap-1.5 pt-2 text-[11px] font-bold text-destructive">
              <Trash2 className="h-3.5 w-3.5" /> Seite löschen
            </button>
          )}
        </div>

        <SeitenCanvas page={draft} selectedId={selectedId} onSelect={setSelectedId} onPatch={patch} />

        <SeitenInspector
          el={selected}
          onPatch={(changes) => selected && patch(selected.id, changes)}
          onDelete={() => selected && remove(selected.id)}
          onPickImage={() => setPickOpen(true)}
        />
      </div>

      <BildWaehlen
        open={pickOpen}
        onOpenChange={setPickOpen}
        onPick={(url) => {
          if (selected) patch(selected.id, { url });
        }}
      />
    </div>
  );
}