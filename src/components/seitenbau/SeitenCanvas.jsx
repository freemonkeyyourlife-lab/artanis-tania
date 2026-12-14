import React, { useRef } from "react";
import SeitenElement from "./SeitenElement";
import { FORMATS, sortElements } from "@/lib/seitenBau";

// Das Blatt selbst. Nichts wird gestaucht: die Seite hat immer ihr Verhältnis,
// Bilder sitzen passend darin.
export default function SeitenCanvas({ page, selectedId, onSelect, onPatch }) {
  const ref = useRef(null);
  const ratio = FORMATS[page.format]?.ratio || 0.75;

  return (
    <div className="flex w-full justify-center">
      <div
        ref={ref}
        onPointerDown={() => onSelect(null)}
        style={{ aspectRatio: `${ratio}` }}
        className="relative w-full max-w-[680px] overflow-hidden rounded-2xl border-2 border-border bg-elevated"
      >
        {sortElements(page.elements).map((el) => (
          <SeitenElement
            key={el.id}
            el={el}
            selected={el.id === selectedId}
            onSelect={onSelect}
            onPatch={(patch) => onPatch(el.id, patch)}
            canvasRef={ref}
          />
        ))}
      </div>
    </div>
  );
}