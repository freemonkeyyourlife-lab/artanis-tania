import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

// Version 2: oben nur die drei Bereiche — ein Band klappt auf und zeigt alle
// drei Spalten nebeneinander. Nichts ist versteckt.
export default function NavSpalten({ groups, style, waitingChats = 0 }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div
      className="hidden xl:flex items-center relative"
      style={style}
      onMouseLeave={() => setOpen(false)}
    >
      {groups.map((group) => (
        <button
          key={group.label}
          onMouseEnter={() => setOpen(true)}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "px-4 py-2 rounded-full whitespace-nowrap text-gloss transition-colors",
            open ? "text-primary bg-primary/10" : "text-foreground hover:text-primary"
          )}
        >
          {group.label}
        </button>
      ))}

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 glass-strong border-2 border-border rounded-2xl p-5 grid grid-cols-3 gap-6 w-[840px] max-w-[92vw]">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2">
                {group.label}
              </p>
              <div className="flex flex-col max-h-[60vh] overflow-y-auto">
                {group.items.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setOpen(false)}
                    className="px-2 py-1.5 rounded-lg text-[13px] font-semibold text-foreground hover:bg-white/5"
                  >
                    {item.label}
                    {item.path === "/leitstand" && waitingChats > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                        {waitingChats}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}