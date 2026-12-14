import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Image } from "@/components/ui/image";

// Spielt die gebaute Schnittfolge ab — Bild für Bild, mit dem Ton darunter.
export default function TeaserPlayer({ shots = [], tonUrl = "", autoPlay = true, onDone }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const audioRef = useRef(null);

  useEffect(() => {
    setIndex(0);
    setPlaying(autoPlay && shots.length > 0);
  }, [shots, autoPlay]);

  useEffect(() => {
    if (!playing || !shots.length) return;
    const shot = shots[index];
    if (!shot) return;
    const timer = setTimeout(() => {
      if (index + 1 >= shots.length) {
        setPlaying(false);
        setIndex(0);
        onDone?.();
      } else {
        setIndex(index + 1);
      }
    }, shot.ms);
    return () => clearTimeout(timer);
  }, [playing, index, shots]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.play().catch(() => {});
    else audio.pause();
  }, [playing, index]);

  const shot = shots[index];
  if (!shot) return null;

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {shot.mediaType === "VIDEO" ? (
        <video
          key={shot.url}
          src={shot.url}
          className="w-full h-full object-cover"
          muted
          playsInline
          autoPlay
        />
      ) : (
        <Image key={shot.url} src={shot.url} fittingType="fill" className="w-full h-full" />
      )}

      {/* Fortschritt: wie weit der Teaser ist. */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((index + 1) / shots.length) * 100}%` }}
        />
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
        <button
          onClick={() => setPlaying((v) => !v)}
          className="w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          onClick={() => { setIndex(0); setPlaying(true); }}
          className="w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {tonUrl && <audio ref={audioRef} src={tonUrl} loop />}
    </div>
  );
}