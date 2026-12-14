import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowRight, Loader2, Compass } from "lucide-react";
import BrandWordmark from "@/components/BrandWordmark";
import { cn } from "@/lib/utils";

// Die Ankunft: kein Sprung mitten in die Seite, sondern Stück für Stück.
// Ein Schritt, ein Klick, und am Ende landet man genau da, wo der Link hinzeigt.
export default function ShareLanding() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, link: null });
  const [step, setStep] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await base44.entities.ShareLink.filter({ slug, active: true }, "-created_date", 1);
        const link = (res || [])[0] || null;
        if (alive) setState({ loading: false, link });
      } catch (e) {
        if (alive) setState({ loading: false, link: null });
      }
    })();
    return () => {
      alive = false;
    };
  }, [slug]);

  const steps = useMemo(() => {
    const l = state.link;
    if (!l || !Array.isArray(l.steps)) return [];
    return l.steps.filter((s) => s && (s.title || s.text));
  }, [state.link]);

  const target = state.link?.targetPath || "/";
  const isLast = step >= steps.length - 1;
  const current = steps[step];

  const next = () => {
    if (isLast) navigate(target);
    else setStep((s) => s + 1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="flex items-center justify-between px-6 pt-6">
        <Link to="/">
          <BrandWordmark className="text-sm text-foreground" />
        </Link>
        <Link
          to={target}
          className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
        >
          <Compass className="w-3.5 h-3.5" /> Direkt rein
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-5 py-10">
        {state.loading ? (
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        ) : !state.link ? (
          <div className="w-full max-w-md glass rounded-3xl border-2 border-border p-8 text-center">
            <p className="font-heading font-semibold text-2xl text-foreground mb-2">Dieser Link führt nirgendwohin</p>
            <p className="text-[14px] text-muted-foreground mb-6">
              Vielleicht ist er abgelaufen oder falsch geschrieben. Du kannst trotzdem einfach starten.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full glass-btn glass-btn-accent text-[14px] font-bold text-gloss"
            >
              Zur Startseite <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-lg">
            {/* Fortschritt: so viele Punkte wie Schritte */}
            <div className="mb-6 flex items-center justify-center gap-2">
              {(steps.length ? steps : [null]).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    i === step ? "w-8 bg-primary" : i < step ? "w-4 bg-primary/50" : "w-4 bg-border"
                  )}
                />
              ))}
            </div>

            <div className="glass rounded-3xl border-2 border-border p-8 sm:p-10">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground mb-3">
                {state.link.title}
              </p>

              {state.link.intro && step === 0 && (
                <p className="text-[15px] font-semibold text-muted-foreground mb-4">{state.link.intro}</p>
              )}

              {current ? (
                <>
                  <h1 className="font-heading font-semibold text-foreground mb-2" style={{ fontSize: "clamp(26px, 5vw, 40px)", lineHeight: 1.1 }}>
                    {current.title}
                  </h1>
                  <p className="text-[16px] text-muted-foreground">{current.text}</p>
                </>
              ) : (
                <h1 className="font-heading font-semibold text-foreground" style={{ fontSize: "clamp(26px, 5vw, 40px)", lineHeight: 1.1 }}>
                  {state.link.intro || "Willkommen"}
                </h1>
              )}

              <div className="mt-7 h-px w-full" style={{ backgroundImage: "linear-gradient(90deg, #8A6A2B, #E9C46A, #8A6A2B)" }} />

              <div className="mt-6 flex items-center justify-between gap-3">
                <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {steps.length ? `Schritt ${step + 1} von ${steps.length}` : "Bereit"}
                </span>
                <button
                  onClick={next}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass-btn glass-btn-accent text-[15px] font-bold text-gloss"
                >
                  {isLast ? "Los geht's" : "Weiter"} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="mt-4 text-center text-[12px] font-semibold text-muted-foreground">
              Kein Konto nötig. Du kannst jederzeit zurück oder direkt reinspringen.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}