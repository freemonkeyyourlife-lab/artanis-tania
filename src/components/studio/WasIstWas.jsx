import React from "react";
import { HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AREA_THEMES } from "@/lib/areas";
import { cn } from "@/lib/utils";

// Kurz und klar: was ist eine Figur, was ein Charakter, was eine Story — und wo
// man was macht. Jeder Begriff trägt die Farbe seines Bereichs.
const TERMS = [
  {
    area: "gold",
    title: "Figur",
    lead: "Deine Begleiterin",
    text: "Die Präsenz, die unten im Eck steht und durch die Seiten führt — mit Name, Bild, Stimme, eigenen Sätzen und Regie.",
    to: "/erzaehler",
    where: "Figur-Studio",
  },
  {
    area: "violet",
    title: "Charakter",
    lead: "Eine Rolle zum Spielen",
    text: "Aussehen, Stimme und Bilder — eine Rolle, mit der du chattest oder in einer Story spielst.",
    to: "/charakter",
    where: "Charakter-Werkstatt",
  },
  {
    area: "green",
    title: "Story",
    lead: "Ein geführter Ablauf",
    text: "Etappen, die aufeinander folgen. Du legst fest, was passiert und was freigeschaltet wird.",
    to: "/story-dashboard",
    where: "Story-Dashboard",
  },
  {
    area: "blue",
    title: "Vorlage",
    lead: "Ein gespeichertes Setup",
    text: "Bild, Sitzung, Medien oder Chat — einmal eingestellt, immer wieder ladbar.",
    to: "/sitzungs-vorlagen",
    where: "Vorlagen-Bibliothek",
  },
  {
    area: "bronze",
    title: "Baukasten",
    lead: "Bausteine für Situationen",
    text: "Situationen mit Verzweigungen, aus denen Storys entstehen — Stück für Stück zusammengesetzt.",
    to: "/baukasten",
    where: "Baukasten",
  },
  {
    area: "yellow",
    title: "Sitzung & Chat",
    lead: "Der direkte Austausch",
    text: "Eine geführte Sitzung oder ein direkter Chat. Sitzungen teilst du per Geheimcode, Chats laufen direkt.",
    to: "/therapy",
    where: "Sitzungen",
  },
];

export default function WasIstWas() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full glass-btn text-[13px] font-bold text-foreground">
          <HelpCircle className="w-4 h-4" /> Was ist was?
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">Was ist was?</DialogTitle>
        </DialogHeader>
        <p className="-mt-2 text-[13px] text-muted-foreground">
          Kurz erklärt, damit klar ist, womit du arbeitest — und wo du was machst.
        </p>
        <div className="mt-2 max-h-[60vh] space-y-2.5 overflow-y-auto pr-1">
          {TERMS.map((t) => {
            const theme = AREA_THEMES[t.area] || AREA_THEMES.gold;
            return (
              <div key={t.title} className={cn("rounded-xl border-2 p-4 bg-gradient-to-br", theme.band, theme.border)}>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className={cn("h-2.5 w-2.5 rounded-full", theme.dot)} />
                  <p className="font-heading font-semibold text-foreground">{t.title}</p>
                  <span className={cn("text-[11px] font-bold uppercase tracking-[0.16em]", theme.text)}>{t.lead}</span>
                </div>
                <p className="text-[14px] text-muted-foreground">{t.text}</p>
                <Link to={t.to} className={cn("mt-2 inline-block text-[12px] font-bold", theme.text)}>
                  {t.where} →
                </Link>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}