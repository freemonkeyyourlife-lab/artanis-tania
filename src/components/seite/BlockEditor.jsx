import React, { useState } from "react";
import { ChevronUp, ChevronDown, Trash2, Image as ImageIcon, Mic, Square } from "lucide-react";
import BlockAnzeige from "./BlockAnzeige";
import BildWaehlen from "@/components/seitenbau/BildWaehlen";
import useVoiceRecorder from "@/hooks/useVoiceRecorder";

// Ein Baustein im Bauer: ansehen, füllen, hoch oder runter, löschen.
export default function BlockEditor({ block, onPatch, onMove, onDelete }) {
  const [pick, setPick] = useState(null);
  const { recording, busy, toggle } = useVoiceRecorder((fileUri) => onPatch({ voice: fileUri }));
  const needsText = ["TEXT", "ZITAT", "BILD", "STIMME", "KNOPF"].includes(block.kind);

  return (
    <div className="rounded-2xl border-2 border-border bg-card p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">{block.kind}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => onMove(-1)} className="glass-btn rounded-full p-1.5 text-foreground" title="Nach oben">
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => onMove(1)} className="glass-btn rounded-full p-1.5 text-foreground" title="Nach unten">
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <button onClick={onDelete} className="p-1.5 text-destructive" title="Baustein löschen">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <BlockAnzeige block={block} />

      {(block.kind === "BILD" || block.kind === "ZWEI") && (
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => setPick("url")}
            className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-1.5 text-[12px] font-bold text-foreground"
          >
            <ImageIcon className="h-3.5 w-3.5" /> {block.kind === "ZWEI" ? "Bild 1" : "Bild wählen"}
          </button>
          {block.kind === "ZWEI" && (
            <button
              onClick={() => setPick("url2")}
              className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-1.5 text-[12px] font-bold text-foreground"
            >
              <ImageIcon className="h-3.5 w-3.5" /> Bild 2
            </button>
          )}
        </div>
      )}

      {block.kind === "KNOPF" && (
        <input
          value={block.url || ""}
          onChange={(e) => onPatch({ url: e.target.value })}
          placeholder="Ziel, z. B. /videos"
          className="mt-2 w-full rounded-xl border-2 border-border bg-background px-2 py-1.5 text-[12px] font-bold text-foreground"
        />
      )}

      {needsText && (
        <textarea
          value={block.text || ""}
          onChange={(e) => onPatch({ text: e.target.value })}
          rows={["BILD", "STIMME", "KNOPF"].includes(block.kind) ? 1 : 4}
          placeholder={
            block.kind === "BILD"
              ? "Bildunterschrift (optional)"
              : block.kind === "KNOPF"
                ? "Was auf dem Knopf steht"
                : "Dein Text"
          }
          className="mt-2 w-full rounded-xl border-2 border-border bg-background p-2 text-[13px] font-semibold text-foreground"
        />
      )}

      {block.kind === "STIMME" && (
        <button
          onClick={() => toggle(`seite-${block.id}.webm`)}
          className={
            recording
              ? "mt-2 inline-flex items-center gap-1.5 rounded-full bg-destructive px-3 py-1.5 text-[12px] font-bold text-white"
              : "mt-2 inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-1.5 text-[12px] font-bold text-foreground"
          }
        >
          {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          {busy ? "Speichert …" : recording ? "Stopp" : "Aufsprechen"}
        </button>
      )}

      <BildWaehlen
        open={!!pick}
        onOpenChange={(v) => !v && setPick(null)}
        onPick={(url) => {
          if (pick) onPatch({ [pick]: url });
        }}
      />
    </div>
  );
}