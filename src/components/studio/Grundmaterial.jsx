import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Archive, Trash2, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import UniversalIngest from "@/components/studio/UniversalIngest";
import ChatPaste from "@/components/studio/ChatPaste";

const TAGS = ["Joy", "eigenes Material", "Vanessa", "Referenzen"];

// Grundmaterial für dich als Admin: alles, was du schon hast, hier anlesen —
// Dateien, ganze Ordner, Links. Was du hier einwirfst, liegt im Archiv und
// lässt sich später für jede Nutzung holen. Der Tag sagt, woher es kommt.
export default function Grundmaterial() {
  const [tag, setTag] = useState("Joy");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { items: rows } = await base44.entities.Quelle.filter({}, { sort: "-created_date", limit: 12 });
      setItems(rows || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (q) => {
    if (!window.confirm(`„${q.name}" aus dem Grundmaterial löschen?`)) return;
    await base44.entities.Quelle.delete(q.id);
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Archive className="w-5 h-5 text-primary" />
          <p className="font-display text-2xl text-foreground">Grundmaterial</p>
        </div>
        <p className="text-[15px] font-semibold text-muted-foreground max-w-3xl">
          Deine eigenen Sachen anlesen — als Grundlage für alles Weitere. Wähle oben, woher es kommt, dann Dateien,
          Ordner oder Links hineinlegen.
        </p>
      </div>

      {/* Woher kommt das Material? */}
      <div className="flex flex-wrap items-center gap-1.5">
        {TAGS.map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            className={cn(
              "px-4 py-2 rounded-full text-[13px] font-bold transition-colors",
              tag === t ? "bg-primary text-primary-foreground" : "glass-btn text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
          </button>
        ))}
        <input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          placeholder="eigener Tag"
          className="px-3.5 py-2 rounded-full bg-elevated border-2 border-border text-[13px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 w-40"
        />
      </div>

      <UniversalIngest tag={tag.trim()} onIngested={load} />

      <ChatPaste tag={tag.trim()} onSaved={load} />

      {/* Was schon drin ist */}
      <div className="glass rounded-2xl border-2 border-border p-5">
        <p className="font-display text-lg text-foreground mb-3">Zuletzt eingelesen</p>
        {loading ? (
          <div className="flex justify-center py-6">
            <div className="w-6 h-6 border-4 border-border border-t-primary rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-[13px] font-semibold text-muted-foreground py-4">
            Noch nichts drin. Leg oben dein erstes Material ab.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((q) => (
              <div key={q.id} className="flex items-center gap-2.5 rounded-xl border-2 border-border bg-elevated px-3 py-2">
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/40 bg-primary/10 rounded-full px-2 py-0.5">
                  {q.kind}
                </span>
                {q.url ? (
                  <a
                    href={q.url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 flex-1 truncate text-[13px] font-bold text-foreground hover:text-primary inline-flex items-center gap-1.5"
                  >
                    {q.name} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ) : (
                  <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-foreground">{q.name}</span>
                )}
                {(q.tags || []).map((t) => (
                  <span key={t} className="hidden sm:inline shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {t}
                  </span>
                ))}
                <button
                  onClick={() => remove(q)}
                  title="Löschen"
                  className="shrink-0 w-8 h-8 rounded-full bg-destructive/15 text-destructive flex items-center justify-center hover:bg-destructive/25"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}