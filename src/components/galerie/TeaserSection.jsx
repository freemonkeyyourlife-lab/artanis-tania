import React, { useEffect, useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import TeaserForm from "@/components/galerie/TeaserForm";
import TeaserRow from "@/components/galerie/TeaserRow";
import { loadTeaser, deleteTeaser } from "@/lib/teaser";

// „Hey, Bock auf sowas?“ — die Aufstellung über der Sammlung.
export default function TeaserSection() {
  const [teasers, setTeasers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    loadTeaser()
      .then(setTeasers)
      .finally(() => setLoading(false));
  }, []);

  const remove = async (t) => {
    setTeasers((prev) => prev.filter((x) => x.id !== t.id));
    await deleteTeaser(t.id);
  };

  return (
    <section className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="font-display text-xl text-foreground">Hey, Bock auf sowas?</h2>
          <p className="text-[12px] font-semibold text-muted-foreground">
            Deine Teaser: Art, Dauer und Ton auf einen Blick.
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn text-[13px] font-bold text-foreground"
        >
          <Plus className="w-4 h-4" /> Teaser
        </button>
      </div>

      {open && (
        <TeaserForm
          onCreated={(rec) => setTeasers((prev) => [rec, ...prev])}
          onClose={() => setOpen(false)}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </div>
      ) : (
        <TeaserRow teasers={teasers} onDelete={remove} />
      )}
    </section>
  );
}