import React from "react";
import { Link } from "react-router-dom";
import { Eye, Images, Video, Send, ArrowRight } from "lucide-react";
import BrandWordmark from "@/components/BrandWordmark";

// Der öffentliche Einstieg: erst der 18+-Filter (AgeGate), dann nur eine
// Frage — „Was möchtest du?" — mit vier klaren Wegen. Alles Weitere liegt im
// privaten Admin-Bereich.
const OPTIONS = [
  { label: "Schauen", hint: "Inhalte, Storys und Szenen ansehen", icon: Eye, to: "/explore" },
  { label: "Bildergalerie", hint: "Alle Bilder in der Sammlung", icon: Images, to: "/photos" },
  { label: "Webcam", hint: "Live dabei sein — ganz einfach", icon: Video, to: "/live" },
  { label: "Anfrage stellen", hint: "Beschreib, was du sehen willst", icon: Send, to: "/request" },
];

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: "radial-gradient(900px 520px at 50% 0%, rgba(226,149,120,0.10), transparent 60%)" }}
      />

      <div className="relative w-full max-w-3xl">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl sm:text-5xl text-foreground">
            <BrandWordmark />
          </h1>
          <p className="mt-4 text-xs sm:text-sm uppercase tracking-[0.28em] text-muted-foreground">
            Was möchtest du?
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {OPTIONS.map((o) => {
            const Icon = o.icon;
            return (
              <Link
                key={o.label}
                to={o.to}
                className="group flex items-center gap-4 p-6 rounded-3xl glass border-2 border-border hover:border-primary/50 hover:accent-glow transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl text-foreground">{o.label}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{o.hint}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
              </Link>
            );
          })}
        </div>

        <p className="mt-10 text-center text-[12px] text-muted-foreground">
          Alle Personen und Charaktere sind 18 Jahre oder älter. KI-Modelle sind computergeneriert.
        </p>
      </div>
    </div>
  );
}