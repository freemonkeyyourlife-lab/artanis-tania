import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ImagePlus, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import NarratorGallery from "@/components/narrator/NarratorGallery";
import { btnAccentCls } from "@/lib/narratorUi";

// Ein eigener Reiter nur für die Sammlung: Bilder hochladen, per Drag sortieren,
// als Gesicht wählen, austauschen und mit einem Klick endgültig löschen. Alles
// an einer Stelle, ohne erst unter dem Generator suchen zu müssen.
export default function NarratorGalleryTab({ narrator, onSaved }) {
  const { toast } = useToast();
  const [gallery, setGallery] = useState(narrator?.gallery || []);
  const [face, setFace] = useState(narrator?.avatar || "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setGallery(narrator?.gallery || []);
    setFace(narrator?.avatar || "");
  }, [narrator?.id]);

  const keep = async (patch, message) => {
    const rec = await base44.entities.Narrator.update(narrator.id, patch);
    onSaved?.(rec);
    if (message) toast({ title: message });
  };

  const reorder = async (next) => {
    setGallery(next);
    await keep({ gallery: next }, "Reihenfolge gespeichert");
  };

  const remove = async (url) => {
    const next = gallery.filter((u) => u !== url);
    setGallery(next);
    const patch = { gallery: next };
    if (face === url) { setFace(""); patch.avatar = ""; }
    await keep(patch, "Bild entfernt");
  };

  const setFaceImage = async (url) => {
    setFace(url);
    await keep({ avatar: url }, "Das ist jetzt ihr Gesicht");
  };

  const clearFace = async () => {
    setFace("");
    await keep({ avatar: "" }, "Gesichtsbild entfernt");
  };

  const replace = async (oldUrl, file) => {
    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      const next = gallery.map((u) => (u === oldUrl ? res.file_url : u));
      setGallery(next);
      const patch = { gallery: next };
      if (face === oldUrl) { setFace(res.file_url); patch.avatar = res.file_url; }
      await keep(patch, "Bild ausgetauscht");
    } catch (e) {
      toast({ title: "Austausch fehlgeschlagen", variant: "destructive" });
    }
  };

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const file of files) {
        const res = await base44.integrations.Core.UploadPublicFile({ file });
        urls.push(res.file_url);
      }
      const next = [...new Set([...urls, ...gallery])].slice(0, 60);
      setGallery(next);
      await keep({ gallery: next }, `${urls.length} Bild(er) dazu`);
    } catch (err) {
      toast({ title: "Upload fehlgeschlagen", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <label className={`${btnAccentCls} cursor-pointer`}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />} Bilder hinzufügen
          <input type="file" accept="image/*" multiple onChange={upload} className="hidden" />
        </label>
        <span className="text-[12px] font-semibold text-muted-foreground">{gallery.length} Bilder</span>
      </div>

      {gallery.length === 0 ? (
        <p className="py-10 text-center text-[14px] font-semibold text-muted-foreground">
          Noch keine Bilder — lade welche hoch, dann kannst du sie hier sortieren, als Gesicht wählen und löschen.
        </p>
      ) : (
        <NarratorGallery
          gallery={gallery}
          face={face}
          onFace={setFaceImage}
          onReorder={reorder}
          onRemove={remove}
          onReplace={replace}
          onClearFace={clearFace}
        />
      )}
    </div>
  );
}