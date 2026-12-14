import React, { useEffect, useRef, useState } from "react";
import { Wand2, Loader2, Upload, Save, X } from "lucide-react";
import { cn } from "@/lib/utils";
import TeaserPlayer from "@/components/galerie/TeaserPlayer";
import {
  SCHNITT,
  buildShots,
  pickClips,
  loadMediaPool,
  uploadTon,
  saveTrailer,
} from "@/lib/teaserMode";
import { loadVorgaben, loadAuswahl, clearAuswahl } from "@/lib/teaserVorgaben";

const fieldCls =
  "w-full rounded-xl bg-elevated border-2 border-border px-3 py-2 text-[14px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary";

// Teaser-Modus: Dauer, Ton und Schnitt-Art — den Rest baut er sich selbst aus
// deinen Medien zusammen.
export default function TeaserMode({ onSaved, onClose }) {
  const [vorgaben] = useState(() => loadVorgaben());
  const [auswahl, setAuswahl] = useState(() => loadAuswahl());
  const [pool, setPool] = useState([]);
  const [min, setMin] = useState(String(Math.floor(vorgaben.dauer / 60)));
  const [sek, setSek] = useState(String(vorgaben.dauer % 60));
  const [schnitt, setSchnitt] = useState(vorgaben.schnitt);
  const [ton, setTon] = useState(vorgaben.ton || "");
  const [tonFile, setTonFile] = useState(null);
  const [tonUrl, setTonUrl] = useState("");
  const [shots, setShots] = useState([]);
  const [building, setBuilding] = useState(false);
  const [saving, setSaving] = useState(false);
  const tonRef = useRef(null);

  const dauer = (Number(min) || 0) * 60 + (Number(sek) || 0);

  useEffect(() => {
    loadMediaPool().then(setPool);
  }, []);

  const build = async () => {
    setBuilding(true);
    try {
      let url = tonUrl;
      if (tonFile) {
        url = await uploadTon(tonFile);
        setTonUrl(url);
        setTonFile(null);
      }
      const clips = auswahl.length
        ? auswahl.map((a) => ({ url: a.url, mediaType: a.mediaType }))
        : pickClips(pool, schnitt);
      setShots(buildShots({ clips, dauer, schnitt }));
    } finally {
      setBuilding(false);
    }
  };

  const save = async () => {
    if (!shots.length || saving) return;
    setSaving(true);
    try {
      const stamp = new Date().toLocaleString("de-DE", {
        day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
      });
      const rec = await saveTrailer({ title: `Teaser ${stamp}`, ton, tonUrl, schnitt, shots });
      onSaved?.(rec);
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-border bg-card p-5 mb-4">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="font-display text-lg text-foreground">Teaser-Modus</p>
          <p className="text-[12px] font-semibold text-muted-foreground">
            Dauer, Ton und Schnitt-Art — die Einstellungen baut er automatisch aus {pool.length} Medien.
          </p>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-elevated border-2 border-border flex items-center justify-center text-muted-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-3">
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

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Schnitt-Art</p>
            <div className="flex flex-wrap gap-1.5">
              {SCHNITT.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSchnitt(s.id)}
                  title={s.hint}
                  className={cn(
                    "px-3.5 py-2 rounded-full text-[12px] font-bold border-2 transition-colors",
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
            onChange={(e) => setTon(e.target.value)}
            placeholder="Ton in Worten — z. B. Bass, Atem, Regen"
            className={fieldCls}
          />

          <button
            onClick={() => tonRef.current?.click()}
            className="flex items-center gap-2 w-full px-4 py-3 rounded-xl bg-elevated border-2 border-border text-[13px] font-bold text-foreground text-left"
          >
            <Upload className="w-4 h-4 text-primary shrink-0" />
            <span className="truncate">{tonFile ? tonFile.name : tonUrl ? "Ton ist drin — anderen wählen" : "Ton hochladen"}</span>
          </button>
          <input ref={tonRef} type="file" accept="audio/*" className="hidden"
            onChange={(e) => { setTonFile(e.target.files?.[0] || null); e.target.value = ""; }} />

          <button
            onClick={build}
            disabled={building || (!pool.length && !auswahl.length)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full glass-btn glass-btn-accent text-[14px] font-bold disabled:opacity-50"
          >
            {building ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {building ? "Wird gebaut …" : "Automatisch bauen"}
          </button>
          {!pool.length && !auswahl.length && (
            <p className="text-[12px] font-semibold text-muted-foreground">
              Noch kein Material — lade unten zuerst Bilder oder Videos hoch.
            </p>
          )}

          {auswahl.length > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-elevated border-2 border-border px-3 py-2">
              <span className="text-[12px] font-bold text-foreground">
                {auswahl.length} aus deiner Auswahl
              </span>
              <button
                onClick={() => setAuswahl(clearAuswahl())}
                className="text-[12px] font-bold text-muted-foreground hover:text-destructive"
              >
                Auswahl leeren
              </button>
            </div>
          )}
        </div>

        <div className="rounded-xl overflow-hidden border-2 border-border bg-black aspect-video">
          {shots.length ? (
            <TeaserPlayer shots={shots} tonUrl={tonUrl} autoPlay />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-muted-foreground">
              <Wand2 className="w-6 h-6 text-primary" />
              <p className="text-[12px] font-semibold">Hier läuft dann dein Teaser.</p>
            </div>
          )}
        </div>
      </div>

      {shots.length > 0 && (
        <button
          onClick={save}
          disabled={saving}
          className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn text-[13px] font-bold text-foreground disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Wird gespeichert …" : "Als Teaser speichern"}
        </button>
      )}
    </div>
  );
}