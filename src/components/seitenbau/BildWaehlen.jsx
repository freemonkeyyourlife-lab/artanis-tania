import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { Upload, Loader2 } from "lucide-react";

// Bilder aus der eigenen Ablage — die ursprünglich hochgeladenen zuerst.
export default function BildWaehlen({ open, onOpenChange, onPick }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    base44.entities.ImageArchive.filter(
      { mediaType: { $ne: "VIDEO" } },
      { sort: "created_date", limit: 60 }
    )
      .then((p) => setItems(p.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [open]);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      onPick(res.file_url);
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Bild wählen</DialogTitle>
        </DialogHeader>

        <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full glass-btn px-4 py-2 text-[13px] font-bold text-foreground">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Neues Bild hochladen
          <input type="file" accept="image/*" onChange={upload} className="hidden" />
        </label>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mt-3 grid max-h-[55vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {items.map((it) => (
              <button
                key={it.id}
                onClick={() => {
                  onPick(it.url);
                  onOpenChange(false);
                }}
                className="overflow-hidden rounded-xl border-2 border-border hover:border-primary"
              >
                <Image src={it.url} fittingType="fit" className="h-24 w-full" />
              </button>
            ))}
            {!items.length && (
              <p className="col-span-full py-6 text-center text-[13px] font-semibold text-muted-foreground">
                Noch keine Bilder in der Ablage.
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}