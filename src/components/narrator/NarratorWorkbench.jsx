import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Loader2, Plus, ArrowRight } from "lucide-react";
import { chipCls, btnAccentCls } from "@/lib/narratorUi";
import NarratorTopics from "@/components/narrator/NarratorTopics";
import NarratorIdentityCard from "@/components/narrator/NarratorIdentityCard";
import NarratorImageBlock from "@/components/narrator/NarratorImageBlock";
import NarratorGalleryTab from "@/components/narrator/NarratorGalleryTab";
import NarratorVideoBlock from "@/components/narrator/NarratorVideoBlock";
import NarratorVoiceBlock from "@/components/narrator/NarratorVoiceBlock";
import NarratorTextBlock from "@/components/narrator/NarratorTextBlock";
import NarratorRegieBlock from "@/components/narrator/NarratorRegieBlock";
import NarratorImportPanel from "@/components/narrator/NarratorImportPanel";
import NarratorExportPanel from "@/components/narrator/NarratorExportPanel";
import ConciergePanel from "@/components/studio/ConciergePanel";

// Unter "Erweitern" liegt der Rest ihrer Möglichkeiten.
const SUB_TABS = [
  { id: "video", label: "Video" },
  { id: "stimme", label: "Stimme" },
  { id: "text", label: "Text" },
  { id: "regie", label: "Regie" },
  { id: "story", label: "Story-Modus" },
];

const rows = (res) => (Array.isArray(res) ? res : res?.items || []);

export default function NarratorWorkbench() {
  const [list, setList] = useState([]);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("erstellen");
  const [sub, setSub] = useState("video");
  const [identity, setIdentity] = useState({
    name: "",
    kind: "ERZAEHLERIN",
    gender: "WEIBLICH",
    active: true,
    personality: "",
  });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const load = async (keepId) => {
    const items = rows(await base44.entities.Narrator.list("order").catch(() => []));
    setList(items);
    const pick = items.find((x) => x.id === keepId) || items[0] || null;
    setCurrent(pick);
    setIdentity({
      name: pick?.name || "",
      kind: pick?.kind || "ERZAEHLERIN",
      gender: pick?.gender || "WEIBLICH",
      active: pick?.active !== false,
      personality: pick?.personality || "",
    });
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const onSaved = (rec) => {
    if (!rec?.id) return;
    setCurrent((c) => ({ ...c, ...rec }));
    setList((l) => l.map((x) => (x.id === rec.id ? { ...x, ...rec } : x)));
  };

  const create = async () => {
    setBusy(true);
    try {
      const rec = await base44.entities.Narrator.create({ name: "Neue Figur", order: Date.now() });
      await load(rec.id);
      setTab("erstellen");
    } finally {
      setBusy(false);
    }
  };

  const saveIdentity = async () => {
    if (!current?.id || !identity.name.trim()) return;
    setBusy(true);
    setNote("");
    try {
      const rec = await base44.entities.Narrator.update(current.id, { ...identity, name: identity.name.trim() });
      onSaved(rec);
      setNote("Gespeichert.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!current?.id) return;
    if (!window.confirm(`"${current.name}" entfernen?`)) return;
    await base44.entities.Narrator.delete(current.id);
    await load();
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" /> <span className="text-[14px] font-semibold">Wird geladen …</span>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="glass rounded-2xl border-2 border-border p-6 text-center">
        <p className="text-[15px] font-bold text-foreground mb-3">Noch keine Figur da.</p>
        <button onClick={create} disabled={busy} className={btnAccentCls}>
          <Plus className="w-4 h-4" /> Erste Figur anlegen
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Wer gerade dran ist — sonst nichts. */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {list.map((n) => (
          <button key={n.id} onClick={() => load(n.id)} className={chipCls(current.id === n.id)}>
            {n.name || "Ohne Namen"}
          </button>
        ))}
        <button
          onClick={create}
          disabled={busy}
          title="Weitere Figur anlegen"
          className={`${chipCls(false)} inline-flex items-center gap-1`}
        >
          <Plus className="w-3.5 h-3.5" /> Figur
        </button>
      </div>

      <NarratorTopics value={tab} onChange={setTab} />

      <div key={current.id} className="glass rounded-2xl border-2 border-border p-5">
        {tab === "erstellen" && (
          <div className="space-y-6">
            <NarratorIdentityCard
              identity={identity}
              setIdentity={setIdentity}
              onSave={saveIdentity}
              busy={busy}
              note={note}
              onRemove={remove}
            />
            <div className="pt-5 border-t-2 border-border">
              <NarratorImageBlock narrator={current} onSaved={onSaved} />
            </div>
          </div>
        )}

        {tab === "finden" && (
          <div className="space-y-5">
            <NarratorGalleryTab narrator={current} onSaved={onSaved} />
            <div className="pt-5 border-t-2 border-border">
              <Link
                to="/galerie"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn text-[13px] font-bold text-foreground"
              >
                Alle meine Bilder in der großen Galerie <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {tab === "importieren" && <NarratorImportPanel />}

        {tab === "erweitern" && (
          <div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {SUB_TABS.map((s) => (
                <button key={s.id} onClick={() => setSub(s.id)} className={chipCls(sub === s.id)}>
                  {s.label}
                </button>
              ))}
            </div>
            {sub === "video" && <NarratorVideoBlock narrator={current} onSaved={onSaved} />}
            {sub === "stimme" && <NarratorVoiceBlock narrator={current} onSaved={onSaved} />}
            {sub === "text" && <NarratorTextBlock narrator={current} onSaved={onSaved} />}
            {sub === "regie" && <NarratorRegieBlock narrator={current} onSaved={onSaved} />}
            {sub === "story" && <ConciergePanel />}
          </div>
        )}

        {tab === "exportieren" && <NarratorExportPanel />}
      </div>
    </div>
  );
}