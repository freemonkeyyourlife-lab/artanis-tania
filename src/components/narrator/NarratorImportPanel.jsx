import React from "react";
import { Link } from "react-router-dom";
import { Upload, ArrowRight } from "lucide-react";

// Hereinholen: was schon woanders gebaut ist, kommt hier zu dir.
export default function NarratorImportPanel() {
  return (
    <div>
      <h3 className="font-display text-xl text-foreground">Hereinholen</h3>
      <p className="text-[13px] font-semibold text-muted-foreground mt-1 max-w-xl leading-relaxed">
        Eine Figur, die du woanders gebaut hast, kommt über den Bot-Import zu dir — mit Namen, Wesen und
        ihren Bildern. Danach steht sie hier in deiner Reihe.
      </p>
      <Link
        to="/botimport"
        className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-full glass-btn glass-btn-accent text-[13px] font-bold text-gloss"
      >
        <Upload className="w-4 h-4" /> Zum Bot-Import <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}