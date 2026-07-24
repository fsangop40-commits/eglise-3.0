"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, Trash2 } from "lucide-react";
import { SectionCard, Badge, Field } from "@/components/ui/primitives";
import { fmtDate } from "@/lib/utils";
import { Annonce, Priorite } from "@/lib/types";
import { listAnnonces, createAnnonce, deleteAnnonce } from "@/lib/supabase/queries";
import { useToast } from "@/contexts/toast-context";

const emptyForm = { titre: "", description: "", priorite: "Normale" as Priorite };
const toneFor: Record<Priorite, "slate" | "amber" | "red"> = { Normale: "slate", Importante: "amber", Urgente: "red" };

export default function AnnoncesPage() {
  const { showToast } = useToast();
  const [annonces, setAnnouncements] = useState<Annonce[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    listAnnonces()
      .then(setAnnouncements)
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createAnnonce({ ...form, datePublication: new Date().toISOString().slice(0, 10) });
      setAnnouncements([created, ...annonces]);
      setForm(emptyForm);
      setShowForm(false);
      showToast("Annonce publiée avec succès.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer définitivement cette annonce ?")) return;
    try {
      await deleteAnnonce(id);
      setAnnouncements(annonces.filter((a) => a.id !== id));
      showToast("Annonce supprimée.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-rose-500/20"
        >
          <Plus size={16} /> Nouvelle annonce
        </button>
      </div>

      {showForm && (
        <SectionCard title="Créer une annonce">
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Titre" full>
              <input required value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} className="input" />
            </Field>
            <Field label="Description" full>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input min-h-[80px]" />
            </Field>
            <Field label="Priorité">
              <select value={form.priorite} onChange={(e) => setForm({ ...form, priorite: e.target.value as Priorite })} className="input">
                {["Normale", "Importante", "Urgente"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <div className="md:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">
                Annuler
              </button>
              <button disabled={saving} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-500 disabled:opacity-60">
                {saving ? "Publication..." : "Publier"}
              </button>
            </div>
          </form>
        </SectionCard>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
          <Loader2 size={16} className="animate-spin" /> Chargement...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {annonces.map((a) => (
            <div key={a.id} className="rounded-[20px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-card p-5">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-100">{a.titre}</h4>
                <Badge tone={toneFor[a.priorite]}>{a.priorite}</Badge>
              </div>
              <p className="text-sm text-slate-500">{a.description}</p>
              <div className="flex items-center justify-between mt-3">
                <p className="text-xs text-slate-400">{fmtDate(a.datePublication)}</p>
                <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
