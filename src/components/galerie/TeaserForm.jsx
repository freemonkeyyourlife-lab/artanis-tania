import React, { useRef, useState } from "react";
import { Upload, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ARTEN, artLabel, createTeaser } from "@/lib/teaser";

const fieldCls =
  "w-full rounded-xl bg-elevated border-2 border-border px-3 py-2 text-[14px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary";

// Teaser eingeben wie einen Filmvorspann: Art, Dauer, Ton — und die Datei dazu.
export default function TeaserForm({ onCreated, onClose }) {
  const [title, setTitle] = useState("");
  const [art, setArt] = useState("SZENE");
  const [min, setMin] = useState("0");
  const [sek, setSek] = useState("30");
  const [ton, setTon] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [tonFile, setTonFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const mediaRef = useRef(null);
  const tonRef = useRef(null);

  const dauer = (Number(min) || 0) * 60 + (Number(sek) || 0);

  const save = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      const rec = await createTeaser({ title: title.trim(), art, dauer, ton, mediaFile, tonFile });
      onCreated?.(rec);
      setTitle(""); setTon(""); setMediaFile(null); setTonFile(null);
      setMin("0"); setSek("30");
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-border bg-card p-5 mb-4">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="font-display text-lg text-foreground">Teaser anlegen</p>
          <p className="text-[12px] font-semibold text-muted-foreground">
            Art, Dauer, Ton und die Datei — wie bei einem Filmteaser.
          </p>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-elevated border-2 border-border flex items-center justify-center text-muted-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Wie heißt der Teaser?"
          className={fieldCls}
        />

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Art</p>
          <div className="flex flex-wrap gap-1.5">
            {ARTEN.map((a) => (
              <button
                key={a}
                onClick={() => setArt(a)}
                className={cn(
                  "px-3.5 py-2 rounded-full text-[12px] font-bold border-2 transition-colors",
                  art === a ? "bg-primary text-primary-foreground border-primary" : "bg-elevated border-border text-muted-foreground"
                )}
              >
                {artLabel(a)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end gap-2">
          <div className="w-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Minuten</p>
            <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} className={fieldCls} />
          </div>
          <div className="w-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Sekunden</p>
            <input type="number" min="0" max="59" value={sek} onChange={(e) => setSek(e.target.value)} className={fieldCls} />
          </div>
          <span className="pb-2.5 text-[13px] font-bold text-muted-foreground">Dauer</span>
        </div>

        <input
          value={ton}
          onChange={(e) => setTon(e.target.value)}
          placeholder="Ton in Worten — z. B. tiefes Atmen, Bass"
          className={fieldCls}
        />

        <div className="grid sm:grid-cols-2 gap-2">
          <button
            onClick={() => mediaRef.current?.click()}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-elevated border-2 border-border text-[13px] font-bold text-foreground text-left"
          >
            <Upload className="w-4 h-4 text-primary shrink-0" />
            <span className="truncate">{mediaFile ? mediaFile.name : "Bild oder Video hochladen"}</span>
          </button>
          <button
            onClick={() => tonRef.current?.click()}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-elevated border-2 border-border text-[13px] font-bold text-foreground text-left"
          >
            <Upload className="w-4 h-4 text-primary shrink-0" />
            <span className="truncate">{tonFile ? tonFile.name : "Ton hochladen"}</span>
          </button>
        </div>

        <input ref={mediaRef} type="file" accept="image/*,video/*,audio/*" className="hidden"
          onChange={(e) => { setMediaFile(e.target.files?.[0] || null); e.target.value = ""; }} />
        <input ref={tonRef} type="file" accept="audio/*" className="hidden"
          onChange={(e) => { setTonFile(e.target.files?.[0] || null); e.target.value = ""; }} />

        <button
          onClick={save}
          disabled={!title.trim() || saving}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full glass-btn glass-btn-accent text-[14px] font-bold disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {saving ? "Wird gespeichert …" : "Teaser speichern"}
        </button>
      </div>
    </div>
  );
}