import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link2, Copy, Check, Trash2, Plus, ExternalLink, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_STEPS, SHARE_PRESETS, makeSlug, shareLinkUrl } from "@/lib/shareLinks";

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl bg-elevated border-2 border-border text-[14px] font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60";
const labelCls = "block text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground mb-1.5";

const emptyForm = () => ({
  id: null,
  title: "",
  slug: "",
  intro: "",
  targetPath: "/",
  steps: DEFAULT_STEPS.map((s) => ({ ...s })),
  active: true,
});

// Hier legst du den Link vorher fest: Name, Adresse, Ziel und die langsame
// Ankunft. Kopieren, verschicken — er öffnet für jeden, ohne Login.
export default function ShareLinkManager() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm());
  const [copied, setCopied] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const data = await base44.entities.ShareLink.list("-created_date");
      setLinks(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setStep = (i, k, v) =>
    setForm((f) => ({ ...f, steps: f.steps.map((s, j) => (j === i ? { ...s, [k]: v } : s)) }));

  const save = async () => {
    const slug = makeSlug(form.slug || form.title);
    if (!form.title.trim() || !slug) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug,
        intro: form.intro.trim(),
        targetPath: form.targetPath || "/",
        steps: form.steps.filter((s) => (s.title || "").trim() || (s.text || "").trim()),
        active: form.active,
      };
      if (form.id) await base44.entities.ShareLink.update(form.id, payload);
      else await base44.entities.ShareLink.create(payload);
      setForm(emptyForm());
      await load();
    } finally {
      setSaving(false);
    }
  };

  const edit = (l) =>
    setForm({
      id: l.id,
      title: l.title || "",
      slug: l.slug || "",
      intro: l.intro || "",
      targetPath: l.targetPath || "/",
      steps: (l.steps && l.steps.length ? l.steps : DEFAULT_STEPS).map((s) => ({
        title: s.title || "",
        text: s.text || "",
      })),
      active: l.active !== false,
    });

  const remove = async (l) => {
    if (!window.confirm(`Link „${l.title}" wirklich löschen?`)) return;
    await base44.entities.ShareLink.delete(l.id);
    if (form.id === l.id) setForm(emptyForm());
    load();
  };

  const copy = async (slug) => {
    try {
      await navigator.clipboard.writeText(shareLinkUrl(slug));
      setCopied(slug);
      setTimeout(() => setCopied(null), 1800);
    } catch (e) {
      /* Kopieren blockiert — Link steht ja sichtbar da */
    }
  };

  const previewSlug = makeSlug(form.slug || form.title) || "dein-link";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bestehende Links */}
      <div className="glass rounded-2xl border-2 border-border p-6">
        <div className="flex items-center gap-2 mb-1">
          <Link2 className="w-5 h-5 text-primary" />
          <p className="font-display text-xl text-foreground">Deine Links</p>
        </div>
        <p className="text-[13px] font-semibold text-muted-foreground mb-4">
          Jeder Link ist ein Name, den du vorher festlegst. Er öffnet für jeden — ohne Konto.
        </p>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-7 h-7 border-4 border-border border-t-primary rounded-full animate-spin" />
          </div>
        ) : links.length === 0 ? (
          <p className="text-[13px] font-semibold text-muted-foreground py-6">
            Noch kein Link. Leg rechts den ersten an — z. B. für Vanessa.
          </p>
        ) : (
          <div className="space-y-2.5">
            {links.map((l) => (
              <div key={l.id} className="rounded-xl border-2 border-border bg-elevated p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-foreground truncate">{l.title}</p>
                    <p className="text-[12px] font-semibold text-muted-foreground truncate">/s/{l.slug}</p>
                  </div>
                  {!l.active && (
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground border border-border rounded-full px-2 py-0.5">
                      aus
                    </span>
                  )}
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    onClick={() => copy(l.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-[12px] font-bold"
                  >
                    {copied === l.slug ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === l.slug ? "Kopiert" : "Kopieren"}
                  </button>
                  <a
                    href={`/s/${l.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border-2 border-border text-[12px] font-bold text-foreground hover:border-primary/50"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Öffnen
                  </a>
                  <button
                    onClick={() => edit(l)}
                    title="Bearbeiten"
                    className="ml-auto w-8 h-8 rounded-full bg-card border-2 border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => remove(l)}
                    title="Löschen"
                    className="w-8 h-8 rounded-full bg-destructive/15 text-destructive flex items-center justify-center hover:bg-destructive/25"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Link festlegen */}
      <div className="glass rounded-2xl border-2 border-border p-6">
        <div className="flex items-center gap-2 mb-1">
          {form.id ? <Pencil className="w-5 h-5 text-primary" /> : <Plus className="w-5 h-5 text-primary" />}
          <p className="font-display text-xl text-foreground">{form.id ? "Link bearbeiten" : "Neuen Link festlegen"}</p>
        </div>
        <p className="text-[13px] font-semibold text-muted-foreground mb-4">
          Du bestimmst Name, Adresse, Ziel und die Schritte der Ankunft.
        </p>

        <div className="space-y-3">
          <div>
            <label className={labelCls}>Name für dich</label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="z. B. Einladung Vanessa"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Adresse</label>
            <div className="flex items-center gap-1.5">
              <span className="shrink-0 text-[13px] font-bold text-muted-foreground">/s/</span>
              <input
                value={form.slug}
                onChange={(e) => set("slug", e.target.value)}
                placeholder={previewSlug}
                className={inputCls}
              />
            </div>
            <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
              Wird zu /s/{previewSlug} — leer lassen heißt: aus dem Namen machen.
            </p>
          </div>

          <div>
            <label className={labelCls}>Wohin der Link führt</label>
            <select value={form.targetPath} onChange={(e) => set("targetPath", e.target.value)} className={inputCls}>
              {SHARE_PRESETS.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.label} ({p.path})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Begrüßung (eine Zeile)</label>
            <input
              value={form.intro}
              onChange={(e) => set("intro", e.target.value)}
              placeholder="z. B. Schön, dass du da bist."
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Die Ankunft — Schritt für Schritt</label>
            <div className="space-y-2">
              {form.steps.map((s, i) => (
                <div key={i} className="rounded-xl border-2 border-border bg-elevated p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <input
                      value={s.title}
                      onChange={(e) => setStep(i, "title", e.target.value)}
                      placeholder="Überschrift"
                      className="flex-1 bg-transparent text-[13px] font-bold text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                  </div>
                  <textarea
                    value={s.text}
                    onChange={(e) => setStep(i, "text", e.target.value)}
                    placeholder="Was sie hier erfährt …"
                    rows={2}
                    className="w-full bg-transparent text-[13px] font-semibold text-muted-foreground placeholder:text-muted-foreground resize-none focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => set("active", e.target.checked)}
              className="w-4 h-4 accent-[hsl(var(--primary))]"
            />
            <span className="text-[13px] font-bold text-foreground">Link ist offen (jeder kann ihn öffnen)</span>
          </label>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={save}
              disabled={saving || !form.title.trim()}
              className={cn(
                "inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-btn glass-btn-accent text-[14px] font-bold text-gloss",
                (saving || !form.title.trim()) && "opacity-50"
              )}
            >
              {form.id ? "Speichern" : "Link anlegen"}
            </button>
            {form.id && (
              <button
                onClick={() => setForm(emptyForm())}
                className="px-4 py-2.5 rounded-full bg-card border-2 border-border text-[13px] font-bold text-muted-foreground hover:text-foreground"
              >
                Abbrechen
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}