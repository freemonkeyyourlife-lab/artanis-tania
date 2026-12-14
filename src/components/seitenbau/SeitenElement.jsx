import React, { useRef } from "react";
import { Image } from "@/components/ui/image";
import { Mic } from "lucide-react";
import { cn } from "@/lib/utils";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Ein Baustein auf der Seite: ziehen, an der Ecke größer/kleiner, oben drehen.
// Bilder behalten dabei immer ihr Verhältnis — nichts wird verzerrt.
export default function SeitenElement({ el, selected, onSelect, onPatch, canvasRef }) {
  const start = useRef(null);

  const move = (e) => {
    const s = start.current;
    if (!s) return;
    const dx = ((e.clientX - s.px) / s.rect.width) * 100;
    const dy = ((e.clientY - s.py) / s.rect.height) * 100;
    if (s.mode === "move") {
      onPatch({ x: clamp(s.x + dx, -10, 105), y: clamp(s.y + dy, -10, 105) });
    } else if (s.mode === "size") {
      const w = clamp(s.w + dx, 5, 140);
      const keep = el.kind === "BILD" || el.kind === "KREIS";
      onPatch({ w, h: keep ? (s.h * w) / s.w : clamp(s.h + dy, 5, 140) });
    } else {
      const cx = s.rect.left + ((s.x + s.w / 2) / 100) * s.rect.width;
      const cy = s.rect.top + ((s.y + s.h / 2) / 100) * s.rect.height;
      const ang = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      onPatch({ rot: Math.round(ang + 90) });
    }
  };

  const stop = () => {
    start.current = null;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", stop);
  };

  const begin = (e, mode) => {
    e.stopPropagation();
    onSelect(el.id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    start.current = { mode, px: e.clientX, py: e.clientY, x: el.x, y: el.y, w: el.w, h: el.h, rect };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  const radius = el.kind === "KREIS" ? "50%" : el.kind === "BILD" ? "18px" : "10px";
  const flat = el.kind === "BILD" || el.kind === "TEXT";

  return (
    <div
      onPointerDown={(e) => begin(e, "move")}
      style={{
        left: `${el.x}%`,
        top: `${el.y}%`,
        width: `${el.w}%`,
        height: `${el.h}%`,
        transform: `rotate(${el.rot || 0}deg)`,
        borderRadius: radius,
        background: flat ? "transparent" : el.color || "rgba(226,149,120,0.55)",
      }}
      className={cn(
        "absolute cursor-move touch-none select-none",
        selected ? "ring-2 ring-primary" : "ring-1 ring-white/20"
      )}
    >
      {el.kind === "BILD" && el.url && (
        <Image src={el.url} fittingType="fit" className="w-full h-full pointer-events-none" />
      )}
      {el.kind === "BILD" && !el.url && (
        <div className="w-full h-full flex items-center justify-center rounded-[18px] border-2 border-dashed border-white/30 text-[11px] font-bold text-muted-foreground">
          Bild wählen
        </div>
      )}
      {el.kind === "TEXT" && (
        <div
          className="w-full h-full flex items-center justify-center overflow-hidden px-2 text-center font-bold"
          style={{ fontSize: `${el.fontSize || 30}px`, color: el.color || "#f7f7f8" }}
        >
          {el.text}
        </div>
      )}
      {el.voice && (
        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <Mic className="w-3 h-3" />
        </span>
      )}

      {selected && (
        <>
          <span
            onPointerDown={(e) => begin(e, "size")}
            title="Größer / kleiner"
            className="absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-primary border-2 border-background cursor-nwse-resize"
          />
          <span
            onPointerDown={(e) => begin(e, "rotate")}
            title="Drehen"
            className="absolute -top-6 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-foreground border-2 border-background cursor-grab"
          />
        </>
      )}
    </div>
  );
}