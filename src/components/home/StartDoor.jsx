import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { METALS } from "@/lib/metals";

// Eine Start-Tür in einem polierten Metallrahmen. Alle sechs Türen teilen sich
// denselben Rahmen-Aufbau, nur das Metall ist anders — so wirkt der Satz wie
// eine Sammlung von Medaillen. Beim Hover dreht sich der Rahmen um 90°.
export default function StartDoor({ to, index, title, hint, metal = "gold", big = false, filled = false }) {
  const m = METALS[metal] || METALS.gold;

  return (
    <Link
      to={to}
      className="group relative block overflow-hidden rounded-[20px] p-[2px] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ outlineColor: m.hi }}
    >
      <span
        aria-hidden
        className="absolute -inset-[40%] transition-transform duration-700 ease-out group-hover:rotate-90"
        style={{ backgroundImage: `linear-gradient(135deg, ${m.stops})` }}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-black/50" />

      <div className="relative rounded-[18px] bg-card px-5 py-6 sm:px-8 sm:py-9">
        <div className="flex items-center gap-4">
          <span className="hidden sm:block w-8 text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: m.hi }}>
            {index}
          </span>
          <div className="min-w-0 flex-1">
            <p className={cn("font-heading font-semibold text-foreground", big ? "text-2xl sm:text-4xl" : "text-xl sm:text-3xl")}>
              {title}
            </p>
            <p className="mt-1 text-[15px] text-muted-foreground">{hint}</p>
          </div>
          <span className="relative grid h-11 w-11 sm:h-14 sm:w-14 shrink-0 place-items-center overflow-hidden rounded-full p-[2px]">
            <span
              aria-hidden
              className="absolute -inset-[40%] transition-transform duration-700 group-hover:rotate-90"
              style={{ backgroundImage: `linear-gradient(135deg, ${m.stops})` }}
            />
            <span className={cn("absolute inset-[2px] rounded-full bg-card transition-opacity", filled ? "opacity-0" : "group-hover:opacity-0")} />
            <ArrowRight className={cn("relative z-10 h-4 w-4 sm:h-5 sm:w-5 transition-colors", filled ? "text-black" : "text-foreground group-hover:text-black")} />
          </span>
        </div>
      </div>
    </Link>
  );
}