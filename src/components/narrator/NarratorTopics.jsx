import React from "react";
import { Sparkles, Search, Upload, Wand2, Download } from "lucide-react";
import { cn } from "@/lib/utils";

// Fünf Themen, keine Knopfreihe: Erstellen, Finden, Importieren, Erweitern,
// Exportieren. Man wählt erst das Thema, dann zeigt sich, was dazugehört.
export const NARRATOR_TOPICS = [
  { id: "erstellen", label: "Erstellen", hint: "Name, Wesen, ihr Bild", icon: Sparkles },
  { id: "finden", label: "Finden", hint: "Ihre Bilder wiederfinden", icon: Search },
  { id: "importieren", label: "Importieren", hint: "Von außen hereinholen", icon: Upload },
  { id: "erweitern", label: "Erweitern", hint: "Video, Stimme, Regie", icon: Wand2 },
  { id: "exportieren", label: "Exportieren", hint: "Alles mitnehmen", icon: Download },
];

export default function NarratorTopics({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 mb-4">
      {NARRATOR_TOPICS.map((t) => {
        const Icon = t.icon;
        const on = value === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              "group relative overflow-hidden rounded-2xl border-2 p-4 text-left transition-all",
              on
                ? "border-primary bg-gradient-to-br from-primary/25 via-primary/10 to-transparent shadow-[0_0_26px_rgba(226,149,120,0.28)]"
                : "border-border bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-black/30 hover:border-primary/50"
            )}
          >
            <Icon
              className={cn(
                "w-6 h-6 mb-7 transition-colors",
                on ? "text-primary" : "text-muted-foreground group-hover:text-primary"
              )}
            />
            <span className="block font-display text-[16px] leading-tight text-foreground text-gloss">
              {t.label}
            </span>
            <span className="block text-[11px] font-semibold text-muted-foreground mt-0.5">
              {t.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}