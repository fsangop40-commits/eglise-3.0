"use client";

import { useEffect, useState } from "react";
import { Plus, Wallet, Loader2 } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { StatCard, SectionCard, Table, Field, RowActions } from "@/components/ui/primitives";
import { fmtMoney, fmtDate } from "@/lib/utils";
import { Offrande, OffrandeType, MethodePaiement } from "@/lib/types";
import { listOffrandes, createOffrande, updateOffrande, deleteOffrande } from "@/lib/supabase/queries";
import { useToast } from "@/contexts/toast-context";
import { exportCSV } from "@/lib/export";

const emptyForm = { date: new Date().toISOString().slice(0, 10), type: "Offrande" as OffrandeType, montant: "", methode: "Espèces" as MethodePaiement };

export default function OffrandesPage() {
  const { showToast } = useToast();
  const [offrandes, setOfferings] = useState<Offrande[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    listOffrandes()
      .then(setOfferings)
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayTotal = offrandes.filter((o) => o.date === today).reduce((s, o) => s + o.montant, 0);
  const monthTotal = offrandes.reduce((s, o) => s + o.montant, 0);
  const yearTotal = offrandes.reduce((s, o) => s + o.montant, 0);
  const monthlyOfferings = offrandes.reduce<{ month: string; montant: number }[]>((months, offrande) => {
    const month = offrande.date.slice(0, 7);
    const existing = months.find((entry) => entry.month === month);
    if (existing) existing.montant += offrande.montant;
    else months.push({ month, montant: offrande.montant });
    return months;
  }, []).slice(-6);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateOffrande(editingId, {
          date: form.date,
          type: form.type,
          montant: Number(form.montant),
          devise: "USD",
          methode: form.methode,
        });
      } else {
        await createOffrande({
          date: form.date,
          type: form.type,
          montant: Number(form.montant),
          devise: "USD",
          methode: form.methode,
        });
      }
      const refreshed = await listOffrandes();
      setOfferings(refreshed);
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      showToast(editingId ? "Offrande modifiée avec succès." : "Offrande enregistrée avec succès.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  }

  function editOffrande(offrande: Offrande) {
    setEditingId(offrande.id);
    setForm({
      date: offrande.date,
      type: offrande.type,
      montant: String(offrande.montant),
      methode: offrande.methode,
    });
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer définitivement cette transaction ?")) return;
    try {
      await deleteOffrande(id);
      setOfferings(offrandes.filter((o) => o.id !== id));
      showToast("Offrande supprimée.");
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={Wallet} label="Total du jour" value={fmtMoney(todayTotal)} delta="+5%" positive gradient="linear-gradient(135deg,#14B8A6,#0EA5A6)" />
        <StatCard icon={Wallet} label="Total du mois" value={fmtMoney(monthTotal)} delta="+9%" positive gradient="linear-gradient(135deg,#4F6EF7,#6366F1)" />
        <StatCard icon={Wallet} label="Total de l'année" value={fmtMoney(yearTotal)} delta="+14%" positive gradient="linear-gradient(135deg,#8B5CF6,#A855F7)" />
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={() => exportCSV("offrandes", offrandes)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Exporter en CSV
        </button>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-teal-500/20"
        >
          <Plus size={16} /> Enregistrer une offrande
        </button>
      </div>

      {showForm && (
        <SectionCard title="Nouvelle transaction">
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Type d'offrande">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as OffrandeType })} className="input">
                {["Offrande", "Dîme", "Action de grâce", "Don spécial"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Montant (USD)">
              <input required type="number" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} className="input" />
            </Field>
            <Field label="Méthode de paiement">
              <select value={form.methode} onChange={(e) => setForm({ ...form, methode: e.target.value as MethodePaiement })} className="input">
                {["Espèces", "Mobile Money", "Carte", "Virement"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <div className="md:col-span-3 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">
                Annuler
              </button>
              <button disabled={saving} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-500 to-emerald-500 disabled:opacity-60">
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </SectionCard>
      )}

      <SectionCard title="Offrandes par mois">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyOfferings}>
            <CartesianGrid stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} width={40} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F9", fontSize: 12 }} formatter={(v: number) => fmtMoney(v)} />
            <Bar dataKey="montant" radius={[8, 8, 0, 0]} fill="#4F6EF7" />
          </BarChart>
        </ResponsiveContainer>
      </SectionCard>

      <SectionCard title="Historique des transactions">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
            <Loader2 size={16} className="animate-spin" /> Chargement...
          </div>
        ) : (
          <Table
            head={["Date", "Type", "Montant", "Méthode", ""]}
            rows={offrandes.map((o) => [fmtDate(o.date), o.type, fmtMoney(o.montant), o.methode, <RowActions key="a" onEdit={() => editOffrande(o)} onDelete={() => handleDelete(o.id)} />])}
          />
        )}
      </SectionCard>
    </div>
  );
}
