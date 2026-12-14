import React, { useState } from "react";
import { ClipboardPaste, Loader2, Check } from "lucide-react";
import { storeText } from "@/lib/quelleArchive";

const fieldCls =
  "w-full rounded-xl bg-elevated border-2 border-border px-3 py-2 text-[13px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary";

// Chats, die man nicht als Datei bekommt (z. B. Stripchat), einfach
// hineinkopieren — sie liegen danach als Text im Archiv.
export default function ChatPaste({ tag = "", onSaved }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const save = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      await storeText({
        name: name.trim() || `Chat ${new Date().toLocaleDateString("de-DE")}`,
        text: text.trim(),
        tags: tag ? [tag] : [],
      });
      setName("");
      setText("");
      setDone(true);
      onSaved?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-border bg-card p-4">
      <p className="font-display text-lg text-foreground flex items-center gap-2">
        <ClipboardPaste className="w-4 h-4 text-primary" /> Chat einfügen
      </p>
      <p className="text-[12px] font-semibold text-muted-foreground mt-0.5 mb-3">
        Für Verläufe, die es nicht als Datei gibt — Text aus dem Chat kopieren und hier einsetzen.
      </p>

      <input
        value={name}
        onChange={(e) => { setName(e.target.value); setDone(false); }}
        placeholder="Wie heißt der Chat? z. B. Stripchat Dezember"
        className={fieldCls}
      />
      <textarea
        value={text}
        onChange={(e) => { setText(e.target.value); setDone(false); }}
        rows={6}
        placeholder="Chatverlauf hier einfügen …"
        className={`${fieldCls} mt-2 resize-y`}
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={save}
          disabled={busy || !text.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-btn glass-btn-accent text-[13px] font-bold disabled:opacity-50"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardPaste className="w-4 h-4" />}
          {busy ? "Wird abgelegt …" : "Ins Archiv legen"}
        </button>
        {done && (
          <span className="inline-flex items-center gap-1 text-[12px] font-bold text-primary">
            <Check className="w-3.5 h-3.5" /> Liegt im Archiv
          </span>
        )}
      </div>
    </div>
  );
}