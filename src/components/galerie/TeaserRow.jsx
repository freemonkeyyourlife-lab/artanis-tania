import React, { useState } from "react";
import { Film, Music, Clock, Trash2, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import TeaserPlayer from "@/components/galerie/TeaserPlayer";
import { artLabel, mmss } from "@/lib/teaser";

// Die Aufstellung: „Hey, Bock auf sowas?“ — jeder Teaser groß, mit Dauer,
// Art und Ton. Antippen spielt ihn ab.
export default function TeaserRow({ teasers, onDelete }) {
  const [playingId, setPlayingId] = useState(null);

  if (!teasers.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-border p-6 text-center">
        <p className="text-[14px] font-bold text-foreground">Noch kein Teaser.</p>
        <p className="text-[12px] font-semibold text-muted-foreground mt-1">
          Leg den ersten an: Art, Dauer, Ton und die Datei.
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 snap-x-mandatory scrollbar-hide">
      {teasers.map((t) => (
        <div
          key={t.id}
          className="w-[250px] shrink-0 snap-start rounded-2xl overflow-hidden border-2 border-border bg-card"
        >
          <div className="relative aspect-[9/16] bg-elevated">
            {playingId === t.id && t.clips?.length ? (
              <TeaserPlayer
                shots={t.clips.map((c) => ({ url: c.url, mediaType: c.mediaType, ms: c.ms }))}
                tonUrl={t.tonUrl}
                onDone={() => setPlayingId(null)}
              />
            ) : t.mediaType === "IMAGE" && t.mediaUrl ? (
              <Image src={t.mediaUrl} fittingType="fill" className="w-full h-full" />
            ) : t.mediaType === "AUDIO" && t.mediaUrl ? (
              <div className="w-full h-full flex items-center justify-center text-primary">
                <Music className="w-10 h-10" />
              </div>
            ) : t.mediaUrl ? (
              <video src={t.mediaUrl} className="w-full h-full object-cover" controls playsInline preload="metadata" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary">
                <Film className="w-10 h-10" />
              </div>
            )}

            <span className="absolute top-2 left-2 px-2 h-6 rounded-md bg-black/70 text-white text-[11px] font-bold flex items-center">
              {artLabel(t.art)}
            </span>
            <span className="absolute top-2 right-2 h-6 px-2 rounded-md bg-black/70 text-white text-[11px] font-bold flex items-center gap-1">
              <Clock className="w-3 h-3" /> {mmss(t.dauer)}
            </span>
            {!!t.clips?.length && playingId !== t.id && (
              <button
                onClick={() => setPlayingId(t.id)}
                title="Teaser abspielen"
                className="absolute inset-0 flex items-center justify-center bg-black/30"
              >
                <span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <Play className="w-6 h-6" />
                </span>
              </button>
            )}

            <button
              onClick={() => onDelete?.(t)}
              title="Teaser löschen"
              className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center shadow-md"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3">
            <p className="text-[14px] font-bold text-foreground truncate">{t.title}</p>
            {t.ton && <p className="text-[12px] font-semibold text-muted-foreground truncate">{t.ton}</p>}
            {t.tonUrl && <audio src={t.tonUrl} controls className="w-full mt-2 h-8" />}
          </div>
        </div>
      ))}
    </div>
  );
}