import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SCHNITT } from "@/lib/teaserMode";
import { loadVorgaben, saveVorgaben } from "@/lib/teaserVorgaben";

const fieldCls =
  "w-full rounded-xl bg-elevated border-2 border-border px-3 py-2 text-[14px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary";

// Hier gibst du alles vor: Dauer, Schnitt-Art und Ton. Der Teaser-Modus
// startet dann mit genau diesen Werten.
export default function TeaserVorgaben({ onClose }) {
  const [vorgaben] = useState(() => loadVorgaben());
  const [min, setMin] = useState(String(Math.floor(vorgaben.dauer / 60)));
  const [sek, setSek] = useState(String(vorgaben.dauer % 60));
  const [schnitt, setSchnitt] = useState(vorgaben.schnitt);
  const [ton, setTon] = useState(vorgaben.ton || "");
  const [saved, setSaved] = useState(false);

  const save = () => {
    saveVorgaben({
      dauer: (Number(min) || 0) * 60 + (Number(sek) || 0),
      schnitt,
      ton: ton.trim(),
    });
    setSaved(true);
  };

  return (
    <div className="rounded-2xl border-2 border-border bg-card p-5 mb-4">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="font-display text-lg text-foreground">Vorgaben</p>
          <p className="text-[12px] font-semibold text-muted-foreground">
            Einmal einstellen — jeder neue Teaser startet damit.
          </p>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-elevated border-2 border-border flex items-center justify-center text-muted-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-end gap-2">
          <div className="w-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Minuten</p>
            <input type="number" min="0" value={min} onChange={(e) => { setMin(e.target.value); setSaved(false); }} className={fieldCls} />
          </div>
          <div className="w-24">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Sekunden</p>
            <input type="number" min="0" max="59" value={sek} onChange={(e) => { setSek(e.target.value); setSaved(false); }} className={fieldCls} />
          </div>
          <span className="pb-2.5 text-[13px] font-bold text-muted-foreground">Dauer</span>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Schnitt-Art</p>
          <div className="flex flex-wrap gap-1.5">
            {SCHNITT.map((s) => (
              <button
                key={s.id}
                onClick={() => { setSchnitt(s.id); setSaved(false); }}
                title={s.hint}
                className={cn(
                  "px-3.5 py-2 rounded-full text-[12px] font-bold border-2",
                  schnitt === s.id ? "bg-primary text-primary-foreground border-primary" : "bg-elevated border-border text-muted-foreground"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <input
          value={ton}
          onChange={(e) => { setTon(e.target.value); setSaved(false); }}
          placeholder="Ton in Worten — z. B. Bass, Atem, Regen"
          className={fieldCls}
        />

        <button
          onClick={save}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn glass-btn-accent text-[13px] font-bold"
        >
          <Check className="w-4 h-4" /> {saved ? "Gespeichert" : "Vorgaben speichern"}
        </button>
      </div>
    </div>
  );
}