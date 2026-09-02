"use client";

import { useEffect, useState } from "react";
import { Search, Filter, Download, Plus, Loader2, FileSpreadsheet, FileText } from "lucide-react";
import { SectionCard, Badge, Table, RowActions, Field } from "@/components/ui/primitives";
import { fmtDate } from "@/lib/utils";
import { Membre, StatutMembre } from "@/lib/types";
import { listMembres, createMembre, updateMembre, deleteMembre } from "@/lib/supabase/queries";
import { useToast } from "@/contexts/toast-context";
import { exportCSV, exportXLSX, exportPDF } from "@/lib/export";

const emptyForm = { nom: "", sexe: "F" as "M" | "F", telephone: "", ministere: "", dateAdhesion: new Date().toISOString().slice(0, 10), statut: "Actif" as StatutMembre };

export default function MembresPage() {
  const { showToast } = useToast();
  const [membres, setMembres] = useState<Membre[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState<"Tous" | StatutMembre>("Tous");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    listMembres()
      .then(setMembres)
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = membres.filter(
    (m) => m.nom.toLowerCase().includes(search.toLowerCase()) && (statutFilter === "Tous" || m.statut === statutFilter)
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateMembre(editingId, {
          ...form,
          dateNaissance: undefined,
          adresse: undefined,
        });
      } else {
        await createMembre({
          ...form,
          dateNaissance: undefined,
          adresse: undefined,
        });
      }
      const refreshed = await listMembres();
      setMembres(refreshed);
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      showToast(editingId ? "Membre modifié avec succès." : "Membre ajouté avec succès.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  }

  function editMembre(membre: Membre) {
    setEditingId(membre.id);
    setForm({
      nom: membre.nom,
      sexe: membre.sexe,
      telephone: membre.telephone,
      ministere: membre.ministere,
      dateAdhesion: membre.dateAdhesion,
      statut: membre.statut,
    });
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer définitivement ce membre ?")) return;
    try {
      await deleteMembre(id);
      setMembres(membres.filter((m) => m.id !== id));
      showToast("Membre supprimé.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    }
  }

  async function doExport(kind: "csv" | "xlsx" | "pdf") {
    setExportOpen(false);
    const rows = filtered.map((m) => ({
      Nom: m.nom,
      Téléphone: m.telephone,
      Ministère: m.ministere,
      Adhésion: fmtDate(m.dateAdhesion),
      Statut: m.statut,
    }));
    if (kind === "csv") exportCSV("membres", rows);
    if (kind === "xlsx") await exportXLSX("membres", rows);
    if (kind === "pdf")
      await exportPDF(
        "Membres",
        ["Nom", "Téléphone", "Ministère", "Adhésion", "Statut"],
        filtered.map((m) => [m.nom, m.telephone, m.ministere, fmtDate(m.dateAdhesion), m.statut])
      );
    showToast("Export généré avec succès.");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un membre..."
            className="input pl-9"
          />
        </div>
        <div className="flex gap-2 relative">
          <select value={statutFilter} onChange={(e) => setStatutFilter(e.target.value as any)} className="input !w-auto pr-8">
            <option value="Tous">Tous les statuts</option>
            <option value="Actif">Actif</option>
            <option value="Inactif">Inactif</option>
          </select>
          <button
            onClick={() => setExportOpen((o) => !o)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Download size={15} />
            Exporter
          </button>
          {exportOpen && (
            <div className="absolute right-0 top-12 w-48 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl p-1.5 z-30">
              <button onClick={() => doExport("csv")} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                <FileText size={14} /> CSV
              </button>
              <button onClick={() => doExport("xlsx")} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                <FileSpreadsheet size={14} /> Excel
              </button>
              <button onClick={() => doExport("pdf")} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                <FileText size={14} /> PDF
              </button>
            </div>
          )}
          <button
            onClick={() => setShowForm((s) => !s)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/20"
          >
            <Plus size={16} />
            Ajouter
          </button>
        </div>
      </div>

      {showForm && (
        <SectionCard title={editingId ? "Modifier le membre" : "Nouveau membre"}>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Nom complet" full>
              <input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="input" />
            </Field>
            <Field label="Sexe">
              <select value={form.sexe} onChange={(e) => setForm({ ...form, sexe: e.target.value as "M" | "F" })} className="input">
                <option value="F">Féminin</option>
                <option value="M">Masculin</option>
              </select>
            </Field>
            <Field label="Téléphone">
              <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="input" />
            </Field>
            <Field label="Ministère / Service">
              <input value={form.ministere} onChange={(e) => setForm({ ...form, ministere: e.target.value })} className="input" />
            </Field>
            <Field label="Date d'adhésion">
              <input required type="date" value={form.dateAdhesion} onChange={(e) => setForm({ ...form, dateAdhesion: e.target.value })} className="input" />
            </Field>
            <Field label="Statut">
              <select value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value as StatutMembre })} className="input">
                <option value="Actif">Actif</option>
                <option value="Inactif">Inactif</option>
              </select>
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

      <SectionCard title={`Membres (${filtered.length})`}>
        {loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
            <Loader2 size={16} className="animate-spin" /> Chargement...
          </div>
        ) : (
          <Table
            head={["Nom", "Téléphone", "Ministère", "Adhésion", "Statut", ""]}
            rows={filtered.map((m) => [
              m.nom,
              m.telephone,
              m.ministere,
              fmtDate(m.dateAdhesion),
              <Badge key="s" tone={m.statut === "Actif" ? "green" : "slate"}>
                {m.statut}
              </Badge>,
              <RowActions key="a" onEdit={() => editMembre(m)} onDelete={() => handleDelete(m.id)} />,
            ])}
          />
        )}
      </SectionCard>
    </div>
  );
}
