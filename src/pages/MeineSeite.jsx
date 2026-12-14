import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Save, Plus, Trash2, Eye, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BLOCK_KINDS,
  blankBlock,
  blankSeite,
  loadSeiten,
  saveSeite,
  deleteSeite,
} from "@/lib/siteSeite";
import BlockEditor from "@/components/seite/BlockEditor";

// Deine Seite, Seite für Seite: Bausteine hinzufügen, füllen, hoch und runter,
// speichern. Kein Verschieben von Pixeln — nur Inhalt.
export default function MeineSeite() {
  const [seiten, setSeiten] = useState([]);
  const [draft, setDraft] = useState(blankSeite(1));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSeiten()
      .then((list) => {
        setSeiten(list);
        if (list.length) setDraft(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const index = useMemo(() => seiten.findIndex((s) => s.id === draft.id), [seiten, draft.id]);

  const addBlock = (kind) =>
    setDraft((d) => ({ ...d, blocks: [...(d.blocks || []), blankBlock(kind)] }));

  const patchBlock = (id, changes) =>
    setDraft((d) => ({
      ...d,
      blocks: (d.blocks || []).map((b) => (b.id === id ? { ...b, ...changes } : b)),
    }));

  const moveBlock = (id, dir) =>
    setDraft((d) => {
      const blocks = [...(d.blocks || [])];
      const i = blocks.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= blocks.length) return d;
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
      return { ...d, blocks };
    });

  const removeBlock = (id) =>
    setDraft((d) => ({ ...d, blocks: (d.blocks || []).filter((b) => b.id !== id) }));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveSeite(draft);
      const list = await loadSeiten();
      setSeiten(list);
      setDraft(list.find((s) => s.id === saved.id) || saved);
    } finally {
      setSaving(false);
    }
  };

  const neueSeite = () => {
    const nummer = seiten.length + 1;
    setDraft(blankSeite(nummer));
  };

  const removeSeite = async () => {
    if (!draft.id) return;
    await deleteSeite(draft.id);
    const list = await loadSeiten();
    setSeiten(list);
    setDraft(list[0] || blankSeite(1));
  };

  if (loading)
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-foreground">Meine Seite</h1>
          <p className="text-[13px] font-semibold text-muted-foreground">
            Bausteine untereinander, du füllst nur den Inhalt. Oben und unten schieben, fertig.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/uebersicht" className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground">
            <Boxes className="h-3.5 w-3.5" /> Baukasten
          </Link>
          {draft.id && (
            <a
              href={`/seite/${draft.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
            >
              <Eye className="h-3.5 w-3.5" /> Ansehen
            </a>
          )}
          <button onClick={save} className="inline-flex items-center gap-1.5 rounded-full glass-btn glass-btn-accent px-4 py-2 text-[12px] font-bold">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Speichern
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {seiten.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setDraft(s)}
            className={cn(
              "rounded-full px-3 py-1.5 text-[12px] font-bold",
              s.id === draft.id ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
            )}
          >
            {s.titel || `Seite ${i + 1}`}
          </button>
        ))}
        <button onClick={neueSeite} className="inline-flex items-center gap-1 rounded-full glass-btn px-3 py-1.5 text-[12px] font-bold text-foreground">
          <Plus className="h-3.5 w-3.5" /> Neue Seite
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Titel</span>
          <input
            value={draft.titel || ""}
            onChange={(e) => setDraft((d) => ({ ...d, titel: e.target.value }))}
            className="mt-1 w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-[14px] font-bold text-foreground"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Untertitel</span>
          <input
            value={draft.untertitel || ""}
            onChange={(e) => setDraft((d) => ({ ...d, untertitel: e.target.value }))}
            className="mt-1 w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-[13px] font-semibold text-foreground"
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Adresse</span>
        <span className="text-[12px] font-semibold text-muted-foreground">/seite/</span>
        <input
          value={draft.slug || ""}
          onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value.replace(/[^a-z0-9-]/gi, "-").toLowerCase() }))}
          className="w-40 rounded-xl border-2 border-border bg-background px-2 py-1 text-[12px] font-bold text-foreground"
        />
        <button
          onClick={() => setDraft((d) => ({ ...d, veroeffentlicht: !d.veroeffentlicht }))}
          className={cn(
            "rounded-full px-3 py-1.5 text-[12px] font-bold",
            draft.veroeffentlicht ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
          )}
        >
          {draft.veroeffentlicht ? "Veröffentlicht" : "Nicht veröffentlicht"}
        </button>
        {draft.id && (
          <button onClick={removeSeite} className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-destructive">
            <Trash2 className="h-3.5 w-3.5" /> Seite löschen
          </button>
        )}
      </div>

      <div className="mt-5 rounded-2xl border-2 border-border bg-background/40 p-4">
        <h2 className="font-display text-2xl text-foreground">{draft.titel || "Ohne Titel"}</h2>
        {draft.untertitel && (
          <p className="mb-3 text-[13px] font-semibold text-muted-foreground">{draft.untertitel}</p>
        )}
        <div className="mt-3 space-y-3">
          {(draft.blocks || []).map((b) => (
            <BlockEditor
              key={b.id}
              block={b}
              onPatch={(changes) => patchBlock(b.id, changes)}
              onMove={(dir) => moveBlock(b.id, dir)}
              onDelete={() => removeBlock(b.id)}
            />
          ))}
          {!(draft.blocks || []).length && (
            <p className="py-6 text-center text-[13px] font-semibold text-muted-foreground">
              Noch leer. Füg unten einen Baustein hinzu.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {BLOCK_KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => addBlock(k.id)}
            className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> {k.label}
          </button>
        ))}
      </div>
    </div>
  );
}