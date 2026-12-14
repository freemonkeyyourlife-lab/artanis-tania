import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, FileDown, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { loadLayout } from "@/lib/siteLayout";
import { buildArbeitspapier, paperCount, downloadWord } from "@/lib/arbeitspapier";

// Das Arbeitspapier: die ganze Menüführung als Dokument, das man lesen,
// ausdrucken und als Word-Datei mitnehmen kann.
const today = () =>
  new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });

export default function Arbeitspapier() {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me().catch(() => null);
    loadLayout()
      .then(setRecord)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const areas = useMemo(() => buildArbeitspapier(record?.navItems), [record]);
  const dateLabel = useMemo(today, []);

  if (loading)
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          to="/struktur"
          className="inline-flex items-center gap-2 text-[13px] font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" /> Zurück zur Struktur
        </Link>
        <button
          onClick={() => downloadWord(areas, dateLabel)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-btn text-[13px] font-bold text-foreground"
        >
          <FileDown className="w-4 h-4" /> Als Word herunterladen
        </button>
      </div>

      <article className="glass rounded-2xl border-2 border-border p-6 sm:p-8">
        <h1 className="font-display text-3xl text-foreground">Menüführung — Arbeitspapier</h1>
        <p className="mt-1 text-[13px] font-semibold text-muted-foreground">
          Stand {dateLabel} · {paperCount(areas)} Punkte in {areas.length} Bereichen
        </p>
        <p className="mt-3 text-[13px] font-semibold text-muted-foreground">
          Oben in der Leiste stehen vier Bereiche. Unter jedem Bereich liegen Schlagwörter, unter
          jedem Schlagwort die Seiten. Jede Seite steht genau einmal im Papier.
        </p>

        <div className="mt-7 space-y-8">
          {areas.map((area) => (
            <section key={area.id}>
              <h2 className="font-display text-xl text-foreground">
                {area.label}{" "}
                <span className="text-[12px] font-bold text-muted-foreground">{area.count} Punkte</span>
              </h2>

              <div className="mt-3 space-y-4">
                {area.groups.map((g) => (
                  <div key={`${area.id}-${g.label}`} className="rounded-xl border-2 border-border bg-card p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      Schlagwort · {g.label}
                    </p>
                    <ul className="mt-2 divide-y-2 divide-border">
                      {g.items.map((it) => (
                        <li key={it.path} className="py-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="text-[14px] font-bold text-foreground">{it.label}</span>
                          <span className="text-[11px] font-semibold text-muted-foreground">{it.path}</span>
                          {it.desc && (
                            <span className="w-full text-[12px] font-semibold text-muted-foreground">
                              {it.desc}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}