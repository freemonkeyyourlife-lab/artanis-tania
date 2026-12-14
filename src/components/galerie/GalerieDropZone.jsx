import React, { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Hereinziehen oder anklicken: Bilder und Videos landen sofort in der Galerie.
export default function GalerieDropZone({ onUpload, busy }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);

  const send = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => /^(image|video)\//.test(f.type));
    if (!files.length) return;
    await onUpload(files);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files); }}
      onClick={() => input.current?.click()}
      className={cn(
        "cursor-pointer rounded-3xl border-2 border-dashed px-6 py-8 text-center transition-colors",
        over ? "border-primary bg-primary/10" : "border-border bg-card/50 hover:border-primary/50"
      )}
    >
      {busy ? (
        <Loader2 className="w-7 h-7 mx-auto mb-2 animate-spin text-primary" />
      ) : (
        <Upload className="w-7 h-7 mx-auto mb-2 text-primary" />
      )}
      <p className="font-display text-lg text-foreground">
        {busy ? "Wird hochgeladen …" : "Bilder und Videos hierher ziehen"}
      </p>
      <p className="text-[13px] font-semibold text-muted-foreground mt-1">
        oder klicken und aussuchen — alles landet sofort in deiner Galerie
      </p>
      <input
        ref={input}
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={(e) => { send(e.target.files); e.target.value = ""; }}
        className="hidden"
      />
    </div>
  );
}