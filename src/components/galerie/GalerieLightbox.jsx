import React, { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, Trash2, Check, Film } from "lucide-react";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";
import { isInAuswahl, toggleAuswahl } from "@/lib/teaserVorgaben";

// Klick auf ein Bild: Großansicht. Hier prüfst du es in Ruhe, spielst Videos ab
// und merkst dir, was in den Teaser soll.
export default function GalerieLightbox({ items, index, onIndex, onClose, onDelete }) {
  const item = items[index];
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    setMarked(item ? isInAuswahl(item.url) : false);
  }, [item?.url]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowRight") onIndex?.(Math.min(items.length - 1, index + 1));
      if (e.key === "ArrowLeft") onIndex?.(Math.max(0, index - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onIndex]);

  if (!item) return null;
  const video = item.mediaType === "VIDEO";

  return (
    <div className="fixed inset-0 z-[90] bg-black/92 backdrop-blur-md flex flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-[12px] font-bold text-white/70">
          {index + 1} von {items.length}
        </span>
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center gap-2 px-2 min-h-0">
        <button
          onClick={() => onIndex?.(Math.max(0, index - 1))}
          disabled={index === 0}
          className="w-11 h-11 shrink-0 rounded-full bg-white/10 text-white flex items-center justify-center disabled:opacity-20"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="max-h-full max-w-full flex items-center justify-center">
          {video ? (
            <video
              key={item.url}
              src={item.url}
              controls
              autoPlay
              playsInline
              className="max-h-[74vh] max-w-full rounded-2xl bg-black"
            />
          ) : (
            <Image
              key={item.url}
              src={item.url}
              fittingType="fit"
              className="max-h-[74vh] max-w-full object-contain rounded-2xl"
            />
          )}
        </div>

        <button
          onClick={() => onIndex?.(Math.min(items.length - 1, index + 1))}
          disabled={index >= items.length - 1}
          className="w-11 h-11 shrink-0 rounded-full bg-white/10 text-white flex items-center justify-center disabled:opacity-20"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-4">
        <span className="px-3 py-2 rounded-full bg-white/10 text-white text-[12px] font-bold max-w-[40vw] truncate">
          {video && <Film className="w-3.5 h-3.5 inline mr-1.5" />}
          {item.name || item.kind || "Ohne Namen"}
        </span>

        <button
          onClick={() => setMarked(toggleAuswahl(item).some((a) => a.url === item.url))}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-bold border-2",
            marked
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-white/10 text-white border-white/20"
          )}
        >
          <Check className="w-4 h-4" />
          {marked ? "Ist im Teaser" : "Für Teaser merken"}
        </button>

        <button
          onClick={() => onDelete?.(item)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-destructive text-white text-[12px] font-bold"
        >
          <Trash2 className="w-4 h-4" /> Löschen
        </button>
      </div>
    </div>
  );
}