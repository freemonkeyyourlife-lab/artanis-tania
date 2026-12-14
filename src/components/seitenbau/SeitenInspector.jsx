import React from "react";
import { Image as ImageIcon, Mic, Square, Trash2, Play, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { playVoice } from "@/lib/seitenBau";
import useVoiceRecorder from "@/hooks/useVoiceRecorder";

const KN = ["Ebene 1", "Ebene 2", "Ebene 3"];

// Was gerade ausgewählt ist: Ebene, Bild, Text und die eigene Stimme dazu.
export default function SeitenInspector({ el, onPatch, onDelete, onPickImage }) {
  const { recording, busy, toggle } = useVoiceRecorder((fileUri) => onPatch({ voice: fileUri }));

  if (!el)
    return (
      <div className="rounded-2xl border-2 border-border bg-card p-4">
        <p className="text-[13px] font-bold text-foreground">Nichts ausgewählt</p>
        <p className="mt-1 text-[12px] font-semibold text-muted-foreground">
          Klick auf einen Baustein, dann stellst du hier Ebene, Bild, Text und Stimme ein.
        </p>
      </div>
    );

  return (
    <div className="space-y-4 rounded-2xl border-2 border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">{el.kind}</p>
        <button onClick={onDelete} className="text-destructive" title="Baustein löschen">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div>
        <p className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          <Layers className="h-3 w-3" /> Ebene
        </p>
        <div className="flex gap-1.5">
          {KN.map((label, i) => (
            <button
              key={label}
              onClick={() => onPatch({ layer: i + 1 })}
              className={cn(
                "rounded-full px-3 py-1.5 text-[12px] font-bold",
                (el.layer || 1) === i + 1 ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={() => onPatch({ fixTop: !el.fixTop })}
          className={cn(
            "mt-2 w-full rounded-full px-3 py-1.5 text-[12px] font-bold",
            el.fixTop ? "glass-btn glass-btn-accent" : "glass-btn text-muted-foreground"
          )}
        >
          Immer oben (Logo)
        </button>
      </div>

      {el.kind === "BILD" && (
        <button
          onClick={onPickImage}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
        >
          <ImageIcon className="h-4 w-4" /> Bild wählen
        </button>
      )}

      {el.kind === "TEXT" && (
        <div className="space-y-2">
          <textarea
            value={el.text || ""}
            onChange={(e) => onPatch({ text: e.target.value })}
            rows={3}
            className="w-full rounded-xl border-2 border-border bg-background p-2 text-[13px] font-semibold text-foreground"
          />
          <label className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Schriftgröße {el.fontSize || 30}
            <input
              type="range"
              min="10"
              max="80"
              value={el.fontSize || 30}
              onChange={(e) => onPatch({ fontSize: Number(e.target.value) })}
              className="mt-1 w-full"
            />
          </label>
        </div>
      )}

      <div>
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Stimme dazu</p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggle(`seite-${el.id}.webm`)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-bold",
              recording ? "bg-destructive text-white" : "glass-btn text-foreground"
            )}
          >
            {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {busy ? "Speichert …" : recording ? "Stopp" : "Aufsprechen"}
          </button>
          {el.voice && (
            <button
              onClick={() => playVoice(el.voice)}
              className="inline-flex items-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
            >
              <Play className="h-3.5 w-3.5" /> Anhören
            </button>
          )}
          {el.voice && (
            <button onClick={() => onPatch({ voice: "" })} className="text-[11px] font-bold text-muted-foreground">
              weg
            </button>
          )}
        </div>
      </div>
    </div>
  );
}