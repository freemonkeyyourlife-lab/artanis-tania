import React from "react";
import { Link } from "react-router-dom";
import { ArrowDown } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import BrandWordmark from "@/components/BrandWordmark";
import StartDoor from "@/components/home/StartDoor";

// Der öffentliche Einstieg: erst der 18+-Filter (AgeGate), dann eine einzige
// Frage — „Was möchtest du?" — links dein Bereich, rechts die anderen. Jeder
// Weg liegt in einem eigenen Metallrahmen. Alles Weitere ist einen Klick weit.
const YOURS = [
  { index: "01", title: "Selbst eine Rolle", hint: "Steig ein und spiel mit — du führst.", to: "/chatmodul", metal: "gold", filled: true },
  { index: "02", title: "Chatten", hint: "Schreib direkt mit ihr.", to: "/messages", metal: "blue" },
  { index: "03", title: "Creator sein", hint: "Bau eigene Charaktere und Storys.", to: "/creator-studio", metal: "violet" },
];

const OTHERS = [
  { index: "04", title: "Charaktere", hint: "Entdecke, wer schon da ist.", to: "/explore", metal: "bronze" },
  { index: "05", title: "Erst mal schauen", hint: "Videos und Bilder ansehen.", to: "/videos", metal: "green" },
  { index: "06", title: "Ideen / weiß noch nicht", hint: "Sag, was du willst — wir finden es.", to: "/request", metal: "yellow" },
];

export default function Home() {
  const reduce = useReducedMotion();

  const rise = (delay) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay } };

  const row = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.5, delay },
        };

  return (
    <div
      className="min-h-screen bg-background text-foreground"
      style={{ paddingLeft: "clamp(20px, 5vw, 96px)", paddingRight: "clamp(20px, 5vw, 96px)" }}
    >
      {/* Oben: Marke links, leise Zugänge rechts. Nichts soll mit der Frage konkurrieren. */}
      <div className="flex items-center justify-between pt-6">
        <Link to="/">
          <BrandWordmark className="text-sm text-foreground" />
        </Link>
        <div className="flex items-center gap-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          <Link to="/login" className="hover:text-foreground">Anmelden</Link>
          <Link to="/account" className="hover:text-foreground">Konto</Link>
        </div>
      </div>

      {/* Der Anfang: eine große Frage, darunter die Metalllinie. */}
      <section className="min-h-[85vh] flex flex-col justify-center py-10">
        <motion.p {...rise(0)} className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground mb-6">
          Hier fängt alles an
        </motion.p>
        <motion.h1
          {...rise(0.09)}
          className="font-heading font-semibold text-foreground"
          style={{ fontSize: "clamp(56px, 11vw, 190px)", lineHeight: 0.95, letterSpacing: "-0.02em" }}
        >
          Was möchtest du?
        </motion.h1>
        <motion.p {...rise(0.18)} className="mt-6 max-w-md text-[15px] text-muted-foreground">
          Story-Games, private Video-Erlebnisse und direkter Austausch.
        </motion.p>
        <div className="mt-8 h-px w-full" style={{ backgroundImage: "linear-gradient(90deg, #8A6A2B, #E9C46A, #8A6A2B)" }} />
        <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" /> Wähle
        </div>
      </section>

      {/* Die zwei Bereiche: links dein Bereich (größer), rechts die anderen. */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Dein Bereich</p>
          <p className="mt-1 mb-6 text-[15px] text-muted-foreground">Was du selbst machst.</p>
          <div className="space-y-4">
            {YOURS.map((d, i) => (
              <motion.div key={d.title} {...row(i * 0.08)}>
                <StartDoor {...d} big />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-border pt-8 lg:pt-0 lg:pl-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Andere / Community</p>
          <p className="mt-1 mb-6 text-[15px] text-muted-foreground">Was schon da ist.</p>
          <div className="space-y-4">
            {OTHERS.map((d, i) => (
              <motion.div key={d.title} {...row(0.2 + i * 0.08)}>
                <StartDoor {...d} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Abschluss: der 18+-Hinweis und die rechtlichen Wege. */}
      <section className="mt-20 border-t border-border pt-6 pb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">
          Alle Personen und Charaktere sind 18 Jahre oder älter. KI-Modelle sind computergeneriert.
        </p>
        <div className="flex items-center gap-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          <Link to="/recht" className="hover:text-foreground">Rechtliches</Link>
          <Link to="/hilfe" className="hover:text-foreground">Hilfe</Link>
        </div>
      </section>
    </div>
  );
}