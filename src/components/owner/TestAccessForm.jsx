import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { PLATFORMS, STATUS, suggestFromEmail, learn } from "@/lib/testAccess";

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl bg-elevated border-2 border-border text-[14px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60";
const labelCls = "block text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground mb-1.5";

// Ein Zugang: wer, wo, mit welcher E-Mail — und ob es beim Ausgeben geklappt hat.
export default function TestAccessForm({ initial, onSaved, onCancel }) {
  const [f, setF] = useState({
    id: initial?.id || null,
    name: initial?.name || "",
    platform: initial?.platform || "",
    email: initial?.email || "",
    identity: initial?.identity || "",
    loginUrl: initial?.loginUrl || "",
    status: initial?.status || "OFFEN",
    cost: initial?.cost ?? 0,
    note: initial?.note || "",
  });
  const [hint, setHint] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const onEmailBlur = () => {
    const s = suggestFromEmail(f.email);
    if (!s) return;
    setF((p) => ({ ...p, name: p.name || s.name, identity: p.identity || s.identity }));
    setHint(
      s.learned
        ? "Bekannt — Name und Rolle automatisch zugeordnet."
        : "Vorschlag aus der E-Mail. Bestätigen merkt sich die Zuordnung für nächstes Mal."
    );
  };

  const save = async () => {
    if (!f.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: f.name.trim(),
        platform: f.platform.trim(),
        email: f.email.trim(),
        identity: f.identity.trim(),
        loginUrl: f.loginUrl.trim(),
        status: f.status,
        cost: Number(f.cost) || 0,
        note: f.note.trim(),
      };
      if (f.id) await base44.entities.TestAccess.update(f.id, payload);
      else await base44.entities.TestAccess.create(payload);
      if (payload.email) learn(payload.email, { name: payload.name, identity: payload.identity });
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-primary/40 bg-card p-5">
      <p className="font-display text-lg text-foreground mb-4">{f.id ? "Zugang bearbeiten" : "Neuer Zugang"}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Name</label>
          <input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="z. B. Joy – Testprofil A" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Wo</label>
          <input
            value={f.platform}
            onChange={(e) => set("platform", e.target.value)}
            placeholder="Joy, ChatGPT, eigene App …"
            list="testaccess-platforms"
            className={inputCls}
          />
          <datalist id="testaccess-platforms">
            {PLATFORMS.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>

        <div>
          <label className={labelCls}>E-Mail</label>
          <input
            value={f.email}
            onChange={(e) => set("email", e.target.value)}
            onBlur={onEmailBlur}
            placeholder="name@beispiel.de"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Wer ist das</label>
          <input value={f.identity} onChange={(e) => set("identity", e.target.value)} placeholder="Vanessa, Testprofil, Admin …" className={inputCls} />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Link zum Reingehen</label>
          <input value={f.loginUrl} onChange={(e) => set("loginUrl", e.target.value)} placeholder="https://…" className={inputCls} />
        </div>

        <div>
          <label className={labelCls}>Geht es?</label>
          <select value={f.status} onChange={(e) => set("status", e.target.value)} className={inputCls}>
            {STATUS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Kosten im Monat (€)</label>
          <input type="number" min="0" step="0.01" value={f.cost} onChange={(e) => set("cost", e.target.value)} className={inputCls} />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Notiz</label>
          <input value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Was du gesehen hast …" className={inputCls} />
        </div>
      </div>

      {hint && <p className="mt-3 text-[12px] font-semibold text-primary">{hint}</p>}

      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={save}
          disabled={saving || !f.name.trim()}
          className={cn(
            "inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn glass-btn-accent text-[14px] font-bold text-gloss",
            (saving || !f.name.trim()) && "opacity-50"
          )}
        >
          {f.id ? "Speichern" : "Anlegen"}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2.5 rounded-full bg-card border-2 border-border text-[13px] font-bold text-muted-foreground hover:text-foreground"
        >
          Abbrechen
        </button>
      </div>
    </div>
  );
}