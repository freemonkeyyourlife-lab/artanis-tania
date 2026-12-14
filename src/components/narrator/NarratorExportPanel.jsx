import React from "react";
import StudioExportAll from "@/components/studio/StudioExportAll";

// Mitnehmen: alles aus dem Studio als ZIP auf die Festplatte.
export default function NarratorExportPanel() {
  return (
    <div>
      <h3 className="font-display text-xl text-foreground">Mitnehmen</h3>
      <p className="text-[13px] font-semibold text-muted-foreground mt-1 max-w-xl leading-relaxed">
        Bilder, Trainings-Bilder, Sprechstunden und Chats liegen danach als ZIP auf deiner Festplatte —
        mit Bildern, Videos und Sprachnachrichten und den Verläufen dazu.
      </p>
      <div className="mt-4">
        <StudioExportAll />
      </div>
    </div>
  );
}