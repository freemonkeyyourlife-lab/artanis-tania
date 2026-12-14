import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Eine Karte: was es ist, wo es liegt, wie es geht.
export default function KastenKarte({ item }) {
  const Icon = item.icon;
  return (
    <div className="flex flex-col rounded-2xl border-2 border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-[15px] font-bold text-foreground">{item.title}</p>
      </div>

      <p className="mt-2 text-[12px] font-semibold text-muted-foreground">{item.what}</p>

      <ol className="mt-3 space-y-1">
        {item.how.map((step, i) => (
          <li key={step} className="flex gap-2 text-[12px] font-semibold text-foreground">
            <span className="text-primary">{i + 1}.</span> {step}
          </li>
        ))}
      </ol>

      <Link
        to={item.path}
        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full glass-btn px-3 py-2 text-[12px] font-bold text-foreground"
      >
        Öffnen <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}