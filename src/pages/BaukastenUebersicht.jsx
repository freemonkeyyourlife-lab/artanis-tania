import React from "react";
import { Link } from "react-router-dom";
import { Boxes, FileText } from "lucide-react";
import { KASTEN } from "@/lib/baukastenUebersicht";
import KastenKarte from "@/components/baukasten/KastenKarte";

// Alles, was du hast: was es ist, wo es liegt, wie es geht.
export default function BaukastenUebersicht() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Boxes className="h-5 w-5 text-primary" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Dein Baukasten</p>
          </div>
          <h1 className="font-display text-3xl text-foreground">Was du hast, wo es liegt, wie es geht</h1>
          <p className="text-[14px] font-semibold text-muted-foreground">
            {KASTEN.length} Werkzeuge. Jede Karte sagt dir in drei Schritten, was zu tun ist.
          </p>
        </div>
        <Link
          to="/arbeitspapier"
          className="inline-flex items-center gap-2 rounded-full glass-btn px-4 py-2 text-[13px] font-bold text-foreground"
        >
          <FileText className="h-4 w-4" /> Arbeitspapier (Word)
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {KASTEN.map((item) => (
          <KastenKarte key={item.path} item={item} />
        ))}
      </div>
    </div>
  );
}