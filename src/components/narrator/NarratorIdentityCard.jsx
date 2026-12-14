import React from "react";
import { Check, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { NARRATOR_GENDERS, NARRATOR_KINDS } from "@/lib/narratorStyle";
import { inputCls, labelCls, chipCls, btnCls, btnAccentCls } from "@/lib/narratorUi";
import VoiceTextArea from "@/components/voice/SpeakField";

// Wer sie ist: Name, Rolle, sie oder er und ihr Wesen. Alles andere baut darauf auf.
export default function NarratorIdentityCard({ identity, setIdentity, onSave, busy, note, onRemove }) {
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Ihr Name</label>
          <input
            value={identity.name}
            onChange={(e) => setIdentity({ ...identity, name: e.target.value })}
            placeholder="z. B. Mira"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Rolle</label>
          <select value={identity.kind} onChange={(e) => setIdentity({ ...identity, kind: e.target.value })} className={inputCls}>
            {NARRATOR_KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Sie oder er</label>
          <div className="flex flex-wrap gap-1.5">
            {NARRATOR_GENDERS.map((g) => (
              <button key={g.id} onClick={() => setIdentity({ ...identity, gender: g.id })} className={chipCls(identity.gender === g.id)}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <label className={labelCls}>
          Ihre Persönlichkeit{" "}
          <span className="font-semibold normal-case tracking-normal opacity-70">wie sie ist — tippen oder sprechen</span>
        </label>
        <VoiceTextArea
          value={identity.personality}
          onChange={(personality) => setIdentity({ ...identity, personality })}
          rows={3}
          placeholder="Wie redet sie? Was mag sie, was nicht? Was macht sie mit dir, wenn du nicht aufpasst?"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <button onClick={onSave} disabled={busy || !identity.name.trim()} className={btnAccentCls}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Speichern
        </button>
        <button
          onClick={() => setIdentity({ ...identity, active: !identity.active })}
          className={cn(btnCls, identity.active ? "text-primary" : "text-muted-foreground")}
        >
          {identity.active ? "Sie ist im Einsatz" : "Sie ist abgeschaltet"}
        </button>
        <button onClick={onRemove} className="ml-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-destructive/15 text-destructive text-[13px] font-bold">
          <Trash2 className="w-4 h-4" /> Entfernen
        </button>
        {note && <span className="text-[12px] font-semibold text-muted-foreground">{note}</span>}
      </div>
    </div>
  );
}