import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Bookmark } from "lucide-react";
import GrundsettingBar from "@/components/chat/GrundsettingBar";

// Beim Start eines Chats: Grundsetting sofort festlegen und gespeicherte
// Chat-Vorlagen mit einem Klick übernehmen. Danach läuft der Chat mit dieser
// Rollenverteilung von der ersten Zeile an.
export default function ChatStartMenu({ grund = [], onGrund, onApply }) {
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    base44.entities.SzenenVorlage
      .filter({ purpose: "CHAT" }, { sort: "-created_date", limit: 30 })
      .then((page) => setTemplates(page.items || []))
      .catch(() => setTemplates([]));
  }, []);

  const apply = (tpl) => {
    let data = {};
    try { data = JSON.parse(tpl.vorstellung || "{}"); } catch (e) { data = {}; }
    onApply?.({
      name: tpl.name,
      grund: Array.isArray(data.grundsetting) ? data.grundsetting : [],
      moods: Array.isArray(data.moods) ? data.moods : [],
      role: data.role || null,
    });
  };

  return (
    <div className="px-4 py-3 border-b border-border bg-card/70">
      <p className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2">Beim Start festlegen</p>
      <GrundsettingBar value={grund} onChange={onGrund} />
      {templates.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] font-semibold text-muted-foreground mb-1.5">
            Chat-Vorlagen — ein Klick übernimmt alles
          </p>
          <div className="flex flex-wrap gap-1.5">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => apply(t)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-elevated text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                <Bookmark className="w-3 h-3" /> {t.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}