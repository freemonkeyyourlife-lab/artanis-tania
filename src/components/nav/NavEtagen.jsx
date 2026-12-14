import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

// Version 3: drei Etagen. Oben stehen nur die drei Bereiche, die zweite Etage
// zeigt die Punkte des gewählten Bereichs — ein Band über die ganze Breite.
export default function NavEtagen({ groups, style, waitingChats = 0 }) {
  const [active, setActive] = useState(null);
  const location = useLocation();

  useEffect(() => setActive(null), [location.pathname]);

  const group = groups.find((g) => g.label === active);

  return (
    <div className="hidden xl:block" style={style}>
      <div className="flex items-center">
        {groups.map((g) => (
          <button
            key={g.label}
            onClick={() => setActive(active === g.label ? null : g.label)}
            className={cn(
              "px-4 py-2 rounded-full whitespace-nowrap text-gloss transition-colors",
              active === g.label ? "text-primary bg-primary/10" : "text-foreground hover:text-primary"
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      {group && (
        <div className="absolute left-0 right-0 top-full z-40 glass-strong border-b-2 border-border px-6 py-3 flex flex-wrap items-center gap-1.5">
          {group.items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setActive(null)}
              className="px-3 py-1.5 rounded-lg text-[13px] font-semibold text-foreground hover:bg-white/5"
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
      )}
    </div>
  );
}