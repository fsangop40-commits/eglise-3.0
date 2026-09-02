"use client";

import { useEffect, useState } from "react";
import { Search, Plus, Loader2 } from "lucide-react";
import { SectionCard, Badge, Table, Field, RowActions } from "@/components/ui/primitives";
import { fmtDate } from "@/lib/utils";
import { Culte, CulteStatut, CulteType } from "@/lib/types";
import { listCultes, createCulte, updateCulte, deleteCulte } from "@/lib/supabase/queries";
import { useToast } from "@/contexts/toast-context";

const emptyForm = {
  date: "",
  heure: "",
  type: "Dimanche" as CulteType,
  moderateur: "",
  predicateur: "",
  theme: "",
  verset: "",
  description: "",
  statut: "Prévu" as CulteStatut,
};

export default function CultesPage() {
  const { showToast } = useToast();
  const [cultes, setCultes] = useState<Culte[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    listCultes()
      .then(setCultes)
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = cultes.filter(
    (c) => c.theme.toLowerCase().includes(search.toLowerCase()) || c.type.toLowerCase().includes(search.toLowerCase())
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = editingId ? await updateCulte(editingId, form) : await createCulte(form);
      const refreshed = await listCultes();
      setCultes(refreshed);
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      showToast(editingId ? "Culte modifié avec succès." : "Culte enregistré avec succès.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  }

  function editCulte(culte: Culte) {
    setEditingId(culte.id);
    setForm({
      date: culte.date,
      heure: culte.heure,
      type: culte.type,
      moderateur: culte.moderateur,
      predicateur: culte.predicateur,
      theme: culte.theme,
      verset: culte.verset ?? "",
      description: culte.description ?? "",
      statut: culte.statut,
    });
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer définitivement ce culte ?")) return;
    try {
      await deleteCulte(id);
      setCultes(cultes.filter((c) => c.id !== id));
      showToast("Culte supprimé.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un culte..."
            className="input pl-9"
          />
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 hover:opacity-90 transition"
        >
          <Plus size={16} /> Ajouter un culte
        </button>
      </div>

      {showForm && (
          <SectionCard title={editingId ? "Modifier le culte" : "Nouveau culte"}>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Date">
              <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input" />
            </Field>
            <Field label="Heure">
              <input required type="time" value={form.heure} onChange={(e) => setForm({ ...form, heure: e.target.value })} className="input" />
            </Field>
            <Field label="Type de culte">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CulteType })} className="input">
                {["Dimanche", "Prière", "Jeunesse", "Veillée"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Modérateur">
              <input value={form.moderateur} onChange={(e) => setForm({ ...form, moderateur: e.target.value })} className="input" />
            </Field>
            <Field label="Prédicateur">
              <input value={form.predicateur} onChange={(e) => setForm({ ...form, predicateur: e.target.value })} className="input" />
            </Field>
            <Field label="Verset de base">
              <input value={form.verset} onChange={(e) => setForm({ ...form, verset: e.target.value })} className="input" />
            </Field>
            <Field label="Thème / Leçon du jour" full>
              <input required value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} className="input" />
            </Field>
            <Field label="Description / Résumé" full>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input min-h-[80px]" />
            </Field>
            <div className="md:col-span-3 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">
                Annuler
              </button>
              <button disabled={saving} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 disabled:opacity-60">
                {saving ? "Enregistrement..." : editingId ? "Modifier" : "Enregistrer"}
              </button>
            </div>
          </form>
        </SectionCard>
      )}

      <SectionCard title={`Liste des cultes (${filtered.length})`}>
        {loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
            <Loader2 size={16} className="animate-spin" /> Chargement...
          </div>
        ) : (
          <Table
            head={["Date", "Type", "Modérateur", "Prédicateur", "Thème", "Statut", ""]}
            rows={filtered.map((c) => [
              fmtDate(c.date),
              c.type,
              c.moderateur,
              c.predicateur,
              c.theme,
              <Badge key="s" tone={c.statut === "Terminé" ? "green" : c.statut === "En cours" ? "amber" : "blue"}>
                {c.statut}
              </Badge>,
              <RowActions
                key="a"
                onView={() => alert(`${c.theme}\n\n${c.description || "Pas de description."}\n\nVerset : ${c.verset || "—"}`)}
                onEdit={() => editCulte(c)}
                onDelete={() => handleDelete(c.id)}
              />,
            ])}
          />
        )}
      </SectionCard>
    </div>
  );
}
