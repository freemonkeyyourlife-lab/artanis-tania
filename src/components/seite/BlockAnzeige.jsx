import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Play, ArrowRight } from "lucide-react";
import { playVoice } from "@/lib/seitenBau";

// So sieht ein Baustein fertig aus — im Bauer und auf der echten Seite gleich.
export default function BlockAnzeige({ block }) {
  if (block.kind === "BILD")
    return block.url ? (
      <figure>
        <Image src={block.url} fittingType="fit" className="w-full rounded-2xl" />
        {block.text && (
          <figcaption className="mt-2 text-[12px] font-semibold text-muted-foreground">{block.text}</figcaption>
        )}
      </figure>
    ) : (
      <Leer text="Hier kommt dein großes Bild hin." />
    );

  if (block.kind === "ZWEI")
    return (
      <div className="grid grid-cols-2 gap-3">
        {[block.url, block.url2].map((url, i) =>
          url ? (
            <Image key={i} src={url} fittingType="fit" className="w-full rounded-2xl" />
          ) : (
            <Leer key={i} text="Bild" />
          )
        )}
      </div>
    );

  if (block.kind === "TEXT")
    return (
      <p
        className="whitespace-pre-line text-[15px] font-semibold leading-relaxed text-foreground"
        style={{ textAlign: block.align || "left" }}
      >
        {block.text || "Hier schreibst du deinen Text."}
      </p>
    );

  if (block.kind === "ZITAT")
    return (
      <blockquote className="border-l-4 border-primary pl-4 font-display text-xl text-foreground">
        {block.text || "Hier steht dein Satz."}
      </blockquote>
    );

  if (block.kind === "KNOPF")
    return block.url ? (
      <Link
        to={block.url}
        className="inline-flex items-center gap-2 rounded-full glass-btn glass-btn-accent px-5 py-2.5 text-[14px] font-bold"
      >
        {block.text || "Weiter"} <ArrowRight className="h-4 w-4" />
      </Link>
    ) : (
      <Leer text="Hier kommt dein Knopf hin — Beschriftung und Ziel." />
    );

  if (block.kind === "STIMME")
    return (
      <div className="rounded-2xl border-2 border-border bg-card p-4">
        <button
          onClick={() => playVoice(block.voice)}
          disabled={!block.voice}
          className="inline-flex items-center gap-2 rounded-full glass-btn px-4 py-2 text-[13px] font-bold text-foreground disabled:opacity-40"
        >
          <Play className="h-4 w-4" /> Anhören
        </button>
        {block.text && (
          <p className="mt-2 text-[12px] font-semibold text-muted-foreground">{block.text}</p>
        )}
        {!block.voice && (
          <p className="mt-2 text-[12px] font-semibold text-muted-foreground">Noch keine Stimme aufgenommen.</p>
        )}
      </div>
    );

  return null;
}

function Leer({ text }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-2xl border-2 border-dashed border-border text-[12px] font-bold text-muted-foreground">
      {text}
    </div>
  );
}