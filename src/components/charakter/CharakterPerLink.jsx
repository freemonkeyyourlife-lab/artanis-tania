import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useToast } from "@/components/ui/use-toast";
import { Link2, Loader2, ArrowDownToLine, X } from "lucide-react";
import { parseLinks, enrichLinks } from "@/lib/linkEnrich";

// Charakter aus einer öffentlichen Seite übernehmen: Adresse einfügen, die
// Seite wird gelesen, Name, Beschreibung, Bild und Galerie kommen als Vorlage
// in die Charakter-Werkstatt. Was hinter einem Login liegt, geht nicht per Link.
export default function CharakterPerLink({ onImported, onClose }) {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [reading, setReading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const read = async () => {
    const [u] = parseLinks(url);
    if (!u) {
      toast({ title: "Bitte eine Adresse einfügen", variant: "destructive" });
      return;
    }
    setReading(true);
    setPreview(null);
    try {
      const [rows, harvestRes] = await Promise.all([
        enrichLinks([u]),
        base44.functions.invoke("linkHarvest", { url: u }).then((r) => r.data).catch(() => null),
      ]);
      const row = rows?.[0];
      const imgs = (harvestRes?.items || []).filter((i) => i.kind === "BILD").map((i) => i.url);
      const images = [...new Set([row?.image, ...imgs].filter(Boolean))].slice(0, 24);
      if ((!row || !row.ok) && images.length === 0) {
        toast({
          title: "Seite nicht lesbar",
          description: "Vielleicht nur mit Login erreichbar. Dann hilft nur der Export der Seite.",
          variant: "destructive",
        });
        return;
      }
      setPreview({
        url: u,
        name: row?.title || "",
        description: row?.description || "",
        avatar: row?.image || images[0] || "",
        images,
      });
    } finally {
      setReading(false);
    }
  };

  const save = async () => {
    if (!preview || saving) return;
    setSaving(true);
    try {
      await base44.entities.Character.create({
        name: preview.name || "Neuer Charakter",
        adultAge: 18,
        fictional: true,
        createdByRole: "GAST",
        description: preview.description || "",
        appearance: preview.description || "",
        avatar: preview.avatar || "",
        images: preview.images || [],
      });
      toast({ title: "Charakter übernommen", description: "Steht jetzt als Vorlage in deiner Sammlung." });
      onImported?.();
      onClose?.();
    } catch (e) {
      toast({ title: "Übernehmen fehlgeschlagen", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="font-display text-lg text-foreground flex items-center gap-2">
          <Link2 className="w-5 h-5 text-primary" /> Charakter per Link
        </p>
        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-elevated flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="text-[13px] text-muted-foreground mb-3">
        Adresse einer öffentlichen Charakterseite einfügen. Name, Beschreibung und Bilder werden gelesen und als
        Vorlage angelegt. Inhalte hinter einem Login lassen sich nicht per Link holen.
      </p>

      <div className="flex flex-wrap gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          className="flex-1 min-w-[220px] rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground"
        />
        <button
          onClick={read}
          disabled={reading || !url.trim()}
          className="glass-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm disabled:opacity-50"
        >
          {reading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />} Seite lesen
        </button>
      </div>

      {preview && (
        <div className="mt-4 rounded-2xl border border-border bg-elevated p-4">
          <div className="flex gap-4">
            {preview.avatar && (
              <Image
                src={preview.avatar}
                fittingType="fill"
                className="w-24 h-24 rounded-2xl border-2 border-border flex-shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <input
                value={preview.name}
                onChange={(e) => setPreview((p) => ({ ...p, name: e.target.value }))}
                placeholder="Name"
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-bold text-foreground mb-2"
              />
              <textarea
                value={preview.description}
                onChange={(e) => setPreview((p) => ({ ...p, description: e.target.value }))}
                rows={3}
                placeholder="Beschreibung"
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground resize-none"
              />
            </div>
          </div>

          {preview.images.length > 0 && (
            <div className="mt-3">
              <p className="text-[12px] font-semibold text-muted-foreground mb-2">
                {preview.images.length} Bilder gefunden
              </p>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {preview.images.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    fittingType="fill"
                    className="w-16 h-16 rounded-xl border border-border flex-shrink-0"
                  />
                ))}
              </div>
            </div>
          )}

          <button
            onClick={save}
            disabled={saving}
            className="glass-btn glass-btn-accent mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm text-gloss disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowDownToLine className="w-4 h-4" />} Als
            Charakter übernehmen
          </button>
        </div>
      )}
    </div>
  );
}