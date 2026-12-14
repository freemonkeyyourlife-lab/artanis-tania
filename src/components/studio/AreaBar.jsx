import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { AREA_THEMES } from "@/lib/areas";

// Ein einheitlicher Kopf für jeden Bereich: links die Farbe und der Name,
// rechts die Aktionen — Erstellen, Importieren, Erweitern, Benutzen, Zurück.
// So entscheidet man oben, was man tut, statt sich durch Formulare zu klicken.
export default function AreaBar({ area = "gold", title, subtitle, onNew, newLabel = "Erstellen", actions = [] }) {
  const theme = AREA_THEMES[area] || AREA_THEMES.gold;

  return (
    <div className={cn("rounded-2xl border-2 p-4 mb-4 bg-gradient-to-br", theme.band, theme.border)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={cn("w-2.5 h-2.5 rounded-full", theme.dot)} />
            <span className={cn("text-[11px] font-bold uppercase tracking-[0.2em]", theme.text)}>{theme.label}</span>
          </div>
          {title && <h2 className="font-display text-xl text-foreground">{title}</h2>}
          {subtitle && <p className="text-[13px] font-semibold text-muted-foreground max-w-2xl">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onNew && (
            <button
              onClick={onNew}
              className={cn("inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-[13px] font-bold", theme.chip)}
            >
              <Plus className="w-4 h-4" /> {newLabel}
            </button>
          )}
          {actions.map((a) => {
            const Icon = a.icon;
            const cls = cn("inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-btn text-[13px] font-bold text-foreground", a.className);
            if (a.to) {
              return (
                <Link key={a.label} to={a.to} className={cls}>
                  {Icon && <Icon className="w-4 h-4" />}
                  {a.label}
                </Link>
              );
            }
            return (
              <button key={a.label} onClick={a.onClick} className={cls}>
                {Icon && <Icon className="w-4 h-4" />}
                {a.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}