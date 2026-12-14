import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  Save,
  Plus,
  Trash2,
  Eye,
  Boxes,
  Printer,
  Mic,
  Square,
  Play,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BLOCK_KINDS,
  ZIELE,
  blankBlock,
  blankSeite,
  loadSeiten,
  saveSeite,
  deleteSeite,
} from "@/lib/siteSeite";
import { playVoice } from "@/lib/seitenBau";
import useVoiceRecorder from "@/hooks/useVoiceRecorder";
import BlockEditor from "@/components/seite/BlockEditor";

// Deine Seite, Seite für Seite, in drei Ebenen:
// 1. Anordnung — was untereinander steht. 2. Funktion — wohin es führt.
// 3. Speichern und Drucken — läuft von allein, gedruckt wird auf Knopfdruck.
export default function MeineSeite() {
  const [seiten, setSeiten] = useState([]);
  const [draft, setDraft] = useState(blankSeite(1));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [dirty, setDirty] = useState(0);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const { recording, busy, toggle } = useVoiceRecorder((fileUri) => edit((d) => ({ ...d, voice: fileUri })));

  useEffect(() => {
    loadSeiten()
      .then((list) => {
        setSeiten(list);
        if (list.length) setDraft(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const edit = (fn) => {
    setDraft(fn);
    setDirty((d) => d + 1);
  };

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveSeite(draftRef.current);
      setDraft((d) => ({ ...d, id: saved.id }));
      setSeiten(await loadSeiten());
      setSavedAt(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
    } finally {
      setSaving(false);
    }
  };

  // Alles wird von selber gespeichert, kurz nachdem du aufgehört hast.
  useEffect(() => {
    if (!dirty) return;
    const t = setTimeout(save, 1200);
    return () => clearTimeout(t);
  }, [dirty]);

  const addBlock = (kind) => edit((d) => ({ ...d, blocks: [...(d.blocks || []), blankBlock(kind)] }));

  const patchBlock = (id, changes) =>
    edit((d) => ({ ...d, blocks: (d.blocks || []).map((b) => (b.id === id ? { ...b, ...changes } : b)) }));

  const moveBlock = (id, dir) =>
    edit((d) => {
      const blocks = [...(d.blocks || [])];
      const i = blocks.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= blocks.length) return d;
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
      return { ...d, blocks };
    });

  const removeBlock = (id) => edit((d) => ({ ...d, blocks: (d.blocks || []).filter((b) => b.id !== id) }));

  const neueSeite = () => setDraft(blankSeite(seiten.length + 1));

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
            Eine Seite nach der anderen: anordnen, Funktion festlegen, einsprechen. Speichern läuft von allein.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/uebersicht"
            className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
          >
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
          <button
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-full glass-btn glass-btn-accent px-4 py-2 text-[12px] font-bold"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Speichern
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5">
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
        <button
          onClick={neueSeite}
          className="inline-flex items-center gap-1 rounded-full glass-btn px-3 py-1.5 text-[12px] font-bold text-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> Nächste Seite
        </button>
      </div>

      {/* Ebene 1 — Anordnung */}
      <Ebene nummer="1" titel="Anordnung" text="Was untereinander auf der Seite steht.">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Titel</span>
            <input
              value={draft.titel || ""}
              onChange={(e) => edit((d) => ({ ...d, titel: e.target.value }))}
              className="mt-1 w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-[14px] font-bold text-foreground"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Untertitel</span>
            <input
              value={draft.untertitel || ""}
              onChange={(e) => edit((d) => ({ ...d, untertitel: e.target.value }))}
              className="mt-1 w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-[13px] font-semibold text-foreground"
            />
          </label>
        </div>

        <div className="mt-4 space-y-3">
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

        <div className="mt-3 flex flex-wrap gap-2">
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
      </Ebene>

      {/* Ebene 2 — Funktion */}
      <Ebene nummer="2" titel="Funktion" text="Wohin die Seite führt und was oben zu hören ist.">
        <div className="flex flex-wrap gap-1.5">
          {ZIELE.map((z) => (
            <button
              key={z.path}
              onClick={() => edit((d) => ({ ...d, funktion: z.path }))}
              className={cn(
                "rounded-full px-3 py-1.5 text-[12px] font-bold",
                draft.funktion === z.path ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
              )}
            >
              {z.label}
            </button>
          ))}
        </div>
        <input
          value={draft.funktion || ""}
          onChange={(e) => edit((d) => ({ ...d, funktion: e.target.value }))}
          placeholder="Ziel von Hand, z. B. /seite/zweite-seite"
          className="mt-2 w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-[12px] font-bold text-foreground"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            onClick={() => toggle(`seite-${draft.slug || "start"}.webm`)}
            className={
              recording
                ? "inline-flex items-center gap-1.5 rounded-full bg-destructive px-3 py-2 text-[12px] font-bold text-white"
                : "inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
            }
          >
            {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {busy ? "Speichert …" : recording ? "Stopp" : "Seite einsprechen"}
          </button>
          <button
            onClick={() => playVoice(draft.voice)}
            disabled={!draft.voice}
            className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" /> Anhören
          </button>
          <span className="text-[11px] font-semibold text-muted-foreground">
            {draft.voice ? "Stimme liegt auf der Seite." : "Ein bis zwei Minuten reichen."}
          </span>
        </div>
      </Ebene>

      {/* Ebene 3 — Speichern und Drucken */}
      <Ebene nummer="3" titel="Speichern und Drucken" text="Gespeichert wird von allein. Gedruckt wird die Seite wie eine Folie.">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1.5 text-[12px] font-bold text-foreground">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 text-emerald-400" />}
            {saving ? "Speichert …" : savedAt ? `Gespeichert ${savedAt}` : "Alles gespeichert"}
          </span>
          <button
            onClick={() => edit((d) => ({ ...d, veroeffentlicht: !d.veroeffentlicht }))}
            className={cn(
              "rounded-full px-3 py-1.5 text-[12px] font-bold",
              draft.veroeffentlicht ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
            )}
          >
            {draft.veroeffentlicht ? "Veröffentlicht" : "Nicht veröffentlicht"}
          </button>
          {draft.id && (
            <a
              href={`/seite/${draft.slug}?druck=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-1.5 text-[12px] font-bold text-foreground"
            >
              <Printer className="h-3.5 w-3.5" /> Drucken
            </a>
          )}
          {draft.id && (
            <button
              onClick={removeSeite}
              className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" /> Seite löschen
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Adresse</span>
          <span className="text-[12px] font-semibold text-muted-foreground">/seite/</span>
          <input
            value={draft.slug || ""}
            onChange={(e) =>
              edit((d) => ({ ...d, slug: e.target.value.replace(/[^a-z0-9-]/gi, "-").toLowerCase() }))
            }
            className="w-40 rounded-xl border-2 border-border bg-background px-2 py-1 text-[12px] font-bold text-foreground"
          />
        </div>
      </Ebene>
    </div>
  );
}

function Ebene({ nummer, titel, text, children }) {
  return (
    <section className="mb-4 rounded-2xl border-2 border-border bg-background/40 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full glass-btn glass-btn-accent text-[12px] font-bold">
          {nummer}
        </span>
        <div>
          <h2 className="font-display text-lg text-foreground">{titel}</h2>
          <p className="text-[11px] font-semibold text-muted-foreground">{text}</p>
        </div>
      </div>
      {children}
    </section>
  );
}