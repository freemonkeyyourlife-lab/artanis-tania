import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, ExternalLink, Copy, Check, Trash2, Pencil, Download, Mail, Euro, Archive } from "lucide-react";
import { cn } from "@/lib/utils";
import { statusOf, nameFromLink, isJoyLink } from "@/lib/testAccess";
import { storeLink } from "@/lib/quelleArchive";
import { useToast } from "@/components/ui/use-toast";
import TestAccessForm from "@/components/owner/TestAccessForm";

// Alle Zugänge auf einen Blick: wer ist wer, welche E-Mail gehört dazu, was
// kostet es — und ob es beim Ausgeben funktioniert hat. Ein Klick rein.
export default function TestAccessBoard() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [joy, setJoy] = useState("");
  const [copied, setCopied] = useState(null);

  const load = async () => {
    try {
      const data = await base44.entities.TestAccess.list("-created_date");
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totals = useMemo(() => {
    const cost = items.reduce((s, i) => s + (Number(i.cost) || 0), 0);
    const ok = items.filter((i) => i.status === "FUNKTIONIERT").length;
    const bad = items.filter((i) => i.status === "FUNKTIONIERT_NICHT").length;
    return { cost, ok, bad };
  }, [items]);

  const remove = async (it) => {
    if (!window.confirm(`„${it.name}" wirklich löschen?`)) return;
    await base44.entities.TestAccess.delete(it.id);
    load();
  };

  const copy = async (it) => {
    if (!it.email) return;
    try {
      await navigator.clipboard.writeText(it.email);
      setCopied(it.id);
      setTimeout(() => setCopied(null), 1600);
    } catch (e) {
      /* Kopieren blockiert */
    }
  };

  // Ein Zugang ist gleichzeitig Material: der Link wandert ins Grundmaterial,
  // mit dem Namen des Zugangs als Herkunft.
  const asMaterial = async (it) => {
    if (!it.loginUrl) return;
    await storeLink(it.loginUrl, {
      name: it.name,
      note: it.identity || it.note || "",
      tags: [it.platform || "Material"].filter(Boolean),
    });
    toast({ title: "Als Material abgelegt", description: "Liegt jetzt im Grundmaterial." });
  };

  const importJoy = () => {
    const url = joy.trim();
    if (!url) return;
    setForm({
      platform: isJoyLink(url) ? "Joy" : "",
      loginUrl: url,
      name: nameFromLink(url),
    });
    setJoy("");
  };

  return (
    <div className="space-y-5">
      {/* Übersicht: was funktioniert, was kostet es */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="glass rounded-2xl border-2 border-border p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Zugänge</p>
          <p className="font-display text-3xl text-foreground">{items.length}</p>
        </div>
        <div className="glass rounded-2xl border-2 border-border p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Funktioniert</p>
          <p className="font-display text-3xl text-emerald-300">
            {totals.ok}
            {totals.bad > 0 && <span className="ml-2 text-[14px] font-bold text-destructive">· {totals.bad} geht nicht</span>}
          </p>
        </div>
        <div className="glass rounded-2xl border-2 border-border p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Im Monat</p>
          <p className="font-display text-3xl text-foreground">{totals.cost.toFixed(2)} €</p>
        </div>
      </div>

      {/* Joy einlesen + neuer Zugang */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 rounded-2xl border-2 border-border bg-elevated px-3 py-1.5">
          <Download className="w-4 h-4 text-primary shrink-0" />
          <input
            value={joy}
            onChange={(e) => setJoy(e.target.value)}
            placeholder="Joy-Link einfügen und einlesen …"
            className="flex-1 bg-transparent text-[14px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            onClick={importJoy}
            disabled={!joy.trim()}
            className={cn(
              "shrink-0 px-3.5 py-1.5 rounded-full bg-primary text-primary-foreground text-[12px] font-bold",
              !joy.trim() && "opacity-40"
            )}
          >
            Einlesen
          </button>
        </div>
        <button
          onClick={() => setForm({})}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full glass-btn glass-btn-accent text-[14px] font-bold text-gloss"
        >
          <Plus className="w-4 h-4" /> Neuer Zugang
        </button>
      </div>

      {form !== null && (
        <TestAccessForm
          initial={form}
          onSaved={() => {
            setForm(null);
            load();
          }}
          onCancel={() => setForm(null)}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-7 h-7 border-4 border-border border-t-primary rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-[14px] font-semibold text-muted-foreground py-10 text-center">
          Noch kein Zugang. Leg den ersten an — oder lies einen Joy-Link ein.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((it) => {
            const st = statusOf(it.status);
            return (
              <div key={it.id} className="rounded-2xl border-2 border-border bg-card p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-elevated border-2 border-border flex items-center justify-center font-display text-lg text-primary shrink-0">
                    {(it.name || "?")[0]}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-bold text-foreground truncate">{it.name}</p>
                      {it.platform && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/40 bg-primary/10 rounded-full px-2 py-0.5">
                          {it.platform}
                        </span>
                      )}
                      <span className={cn("text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5 border-2", st.cls)}>
                        {st.label}
                      </span>
                    </div>
                    <p className="text-[13px] font-semibold text-muted-foreground truncate">
                      {it.identity || "Wer ist das?"}
                      {it.email ? ` · ${it.email}` : ""}
                    </p>
                    {it.note && <p className="mt-1 text-[12px] font-semibold text-muted-foreground/80">{it.note}</p>}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {Number(it.cost) > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-elevated border-2 border-border text-[12px] font-bold text-muted-foreground">
                        <Euro className="w-3 h-3" /> {Number(it.cost).toFixed(2)}
                      </span>
                    )}
                    {it.email && (
                      <button
                        onClick={() => copy(it)}
                        title="E-Mail kopieren"
                        className="w-9 h-9 rounded-full bg-elevated border-2 border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        {copied === it.id ? <Check className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                      </button>
                    )}
                    {it.loginUrl && (
                      <button
                        onClick={() => asMaterial(it)}
                        title="Als Material ablegen"
                        className="w-9 h-9 rounded-full bg-elevated border-2 border-border flex items-center justify-center text-muted-foreground hover:text-primary"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                    {it.loginUrl && (
                      <a
                        href={it.loginUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary text-primary-foreground text-[12px] font-bold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Rein
                      </a>
                    )}
                    <button
                      onClick={() => setForm(it)}
                      title="Bearbeiten"
                      className="w-9 h-9 rounded-full bg-elevated border-2 border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => remove(it)}
                      title="Löschen"
                      className="w-9 h-9 rounded-full bg-destructive/15 text-destructive flex items-center justify-center hover:bg-destructive/25"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}