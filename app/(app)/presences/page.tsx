"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { SectionCard } from "@/components/ui/primitives";
import { weeklyAttendance } from "@/lib/mock-data";
import { fmtDate } from "@/lib/utils";
import { Culte } from "@/lib/types";
import { listCultes, createAttendance } from "@/lib/supabase/queries";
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<string>("");
  const [counts, setCounts] = useState({ papas: 0, mamans: 0, jeunes: 0, enfants: 0, visiteurs: 0 });

  useEffect(() => {
    listCultes()
      .then((c) => {
        setCultes(c);
        if (c[0]) setSelected(c[0].id);
      })
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = Object.values(counts).reduce((a, b) => a + Number(b || 0), 0);

  async function save() {
    if (!selected) {
      showToast("Choisis un culte avant d'enregistrer.", "error");
      return;
    }
    setSaving(true);
    try {
      await createAttendance({ culteId: selected, ...counts });
      showToast("Présences enregistrées avec succès.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setSaving(false);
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
                {saving ? "Enregistrement..." : "Enregistrer les présences"}
              </button>
            </div>
          </>
        )}
      </SectionCard>

      <SectionCard title="Évolution des présences">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={weeklyAttendance}>
            <CartesianGrid stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} width={30} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F9", fontSize: 12 }} />
            <Line type="monotone" dataKey="presents" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4, fill: "#8B5CF6" }} />
          </LineChart>
        </ResponsiveContainer>
      </SectionCard>
    </div>
  );
}
