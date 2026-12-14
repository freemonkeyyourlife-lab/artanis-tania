import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { loadSeiteBySlug } from "@/lib/siteSeite";
import BlockAnzeige from "@/components/seite/BlockAnzeige";

// Die fertige Seite, so wie Besucher sie sehen: Bausteine untereinander.
export default function SeitePublic() {
  const { slug } = useParams();
  const [seite, setSeite] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    loadSeiteBySlug(slug)
      .then(setSeite)
      .catch(() => setSeite(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading)
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );

  if (!seite || !seite.veroeffentlicht)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl text-foreground">Diese Seite ist noch nicht veröffentlicht.</h1>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">{seite.titel}</h1>
      {seite.untertitel && (
        <p className="mt-2 text-[15px] font-semibold text-muted-foreground">{seite.untertitel}</p>
      )}
      <div className="mt-8 space-y-8">
        {(seite.blocks || []).map((b) => (
          <BlockAnzeige key={b.id} block={b} />
        ))}
      </div>
    </div>
  );
}