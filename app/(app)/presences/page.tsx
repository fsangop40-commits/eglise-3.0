"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, Pencil, Trash2 } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { SectionCard } from "@/components/ui/primitives";
import { fmtDate } from "@/lib/utils";
import { Culte, Presence } from "@/lib/types";
import { listCultes, listPresences, createAttendance, updateAttendance, deleteAttendance } from "@/lib/supabase/queries";
import { useToast } from "@/contexts/toast-context";

const categories = [
  { key: "papas", label: "Papas", color: "#4F6EF7" },
  { key: "mamans", label: "Mamans", color: "#8B5CF6" },
  { key: "jeunes", label: "Jeunes", color: "#14B8A6" },
  { key: "enfants", label: "Enfants", color: "#F59E0B" },
  { key: "visiteurs", label: "Visiteurs", color: "#EC4899" },
] as const;

export default function PresencesPage() {
  const { showToast } = useToast();
  const [cultes, setCultes] = useState<Culte[]>([]);
  const [presences, setPresences] = useState<Presence[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>("");
  const [counts, setCounts] = useState({ papas: 0, mamans: 0, jeunes: 0, enfants: 0, visiteurs: 0 });

  useEffect(() => {
    Promise.all([listCultes(), listPresences()])
      .then(([c, p]) => {
        setCultes(c);
        setPresences(p);
        if (c[0]) setSelected(c[0].id);
      })
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData = presences
    .slice()
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""))
    .map((p) => {
      const culte = cultes.find((item) => item.id === p.culteId);
      return {
        week: culte ? `${fmtDate(culte.date)} — ${culte.theme}` : p.culteId,
        presents: p.papas + p.mamans + p.jeunes + p.enfants + p.visiteurs,
      };
    });

  const total = Object.values(counts).reduce((a, b) => a + Number(b || 0), 0);

  async function save() {
    if (!selected) {
      showToast("Choisis un culte avant d'enregistrer.", "error");
      return;
    }
    setSaving(true);
    try {
      const saved = editingId
        ? await updateAttendance(editingId, counts)
        : await createAttendance({ culteId: selected, ...counts });
      const normalized = { id: saved.id, culteId: saved.culteId ?? selected, papas: Number(saved.papas ?? counts.papas), mamans: Number(saved.mamans ?? counts.mamans), jeunes: Number(saved.jeunes ?? counts.jeunes), enfants: Number(saved.enfants ?? counts.enfants), visiteurs: Number(saved.visiteurs ?? counts.visiteurs) };
      setPresences((current) => [normalized, ...current.filter((p) => p.id !== normalized.id && p.culteId !== selected)]);
      setEditingId(null);
      showToast(editingId ? "Présence modifiée avec succès." : "Présences enregistrées avec succès.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  }

  function editPresence(presence: Presence) {
    setEditingId(presence.id);
    setSelected(presence.culteId);
    setCounts({
      papas: presence.papas,
      mamans: presence.mamans,
      jeunes: presence.jeunes,
      enfants: presence.enfants,
      visiteurs: presence.visiteurs,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removePresence(id: string) {
    if (!confirm("Supprimer définitivement cette présence ?")) return;
    try {
      await deleteAttendance(id);
      setPresences((current) => current.filter((presence) => presence.id !== id));
      showToast("Présence supprimée.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Enregistrer les présences">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
            <Loader2 size={16} className="animate-spin" /> Chargement...
          </div>
        ) : cultes.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">Aucun culte disponible. Ajoute d'abord un culte dans le module Cultes.</p>
        ) : (
          <>
            <div className="mb-4">
              <label className="text-xs font-medium text-slate-500">Culte</label>
              <select value={selected} onChange={(e) => setSelected(e.target.value)} className="input mt-1 max-w-sm">
                {cultes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {fmtDate(c.date)} — {c.theme}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {categories.map((cat) => (
                <div key={cat.key}>
                  <label className="text-xs font-medium text-slate-500">{cat.label}</label>
                  <input
                    type="number"
                    min={0}
                    value={counts[cat.key]}
                    onChange={(e) => setCounts({ ...counts, [cat.key]: Number(e.target.value) })}
                    className="input mt-1"
                  />
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-6 flex-wrap">
              <div className="rounded-2xl bg-slate-900 text-white px-5 py-3">
                <p className="text-xs text-slate-300">Total présents</p>
                <p className="text-xl font-bold">{total}</p>
              </div>
              {categories.map((cat) => (
                <div key={cat.key} className="text-sm text-slate-500">
                  {cat.label}: <span className="font-semibold text-slate-700 dark:text-slate-300">{Math.round((counts[cat.key] / total) * 100) || 0}%</span>
                </div>
              ))}
              <button
                onClick={save}
                disabled={saving}
                className="ml-auto flex items-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 disabled:opacity-60"
              >
                <Save size={15} />
                {saving ? "Enregistrement..." : editingId ? "Modifier les présences" : "Enregistrer les présences"}
              </button>
            </div>
          </>
        )}
      </SectionCard>

      <SectionCard title="Évolution des présences">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData}>
            <CartesianGrid stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} width={30} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F9", fontSize: 12 }} />
            <Line type="monotone" dataKey="presents" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4, fill: "#8B5CF6" }} />
          </LineChart>
        </ResponsiveContainer>
      </SectionCard>

      <SectionCard title={`Présences enregistrées (${presences.length})`}>
        {presences.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">Aucune présence enregistrée.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead><tr className="text-left text-xs text-slate-400 border-b border-slate-100"><th className="py-2">Culte</th><th>Papas</th><th>Mamans</th><th>Jeunes</th><th>Enfants</th><th>Visiteurs</th><th>Total</th><th /></tr></thead>
              <tbody>
                {presences.map((presence) => {
                  const culte = cultes.find((item) => item.id === presence.culteId);
                  const presenceTotal = presence.papas + presence.mamans + presence.jeunes + presence.enfants + presence.visiteurs;
                  return <tr key={presence.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3">{culte ? `${fmtDate(culte.date)} — ${culte.theme}` : presence.culteId}</td>
                    <td>{presence.papas}</td><td>{presence.mamans}</td><td>{presence.jeunes}</td><td>{presence.enfants}</td><td>{presence.visiteurs}</td><td className="font-semibold">{presenceTotal}</td>
                    <td><div className="flex gap-1 justify-end"><button aria-label="Modifier" onClick={() => editPresence(presence)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><Pencil size={14} /></button><button aria-label="Supprimer" onClick={() => removePresence(presence.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button></div></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
