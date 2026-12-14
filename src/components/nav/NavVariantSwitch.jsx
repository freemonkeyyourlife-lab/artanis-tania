import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { NAV_VARIANTS, getNavVariant, setNavVariant, subscribeNavVariant } from "@/lib/navVariant";

// Zum Vergleichen: 1, 2 oder 3 — die Kopfzeile wechselt sofort.
export default function NavVariantSwitch() {
  const [variant, setVariant] = useState(getNavVariant);

  useEffect(() => subscribeNavVariant(setVariant), []);

  return (
    <div className="hidden xl:flex items-center gap-1 px-1.5 py-1 rounded-full glass border-2 border-border">
      <span className="px-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        Menü
      </span>
      {NAV_VARIANTS.map((v) => (
        <button
          key={v.id}
          onClick={() => setNavVariant(v.id)}
          title={v.title}
          className={cn(
            "w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors",
            variant === v.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}