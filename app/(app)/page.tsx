"use client";

import { useEffect, useState } from "react";
import { Church, ClipboardCheck, Wallet, Users, Megaphone, AlertTriangle, Loader2 } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell,
} from "recharts";
import { StatCard, SectionCard, Badge } from "@/components/ui/primitives";
import { fmtMoney, fmtDate } from "@/lib/utils";
import { listCultes, listOffrandes, listAnnonces, listMembres, listPresences } from "@/lib/supabase/queries";
import { Culte, Offrande, Annonce, Membre, Presence } from "@/lib/types";
import { useToast } from "@/contexts/toast-context";

export default function DashboardPage() {
  const { showToast } = useToast();
  const [cultes, setCultes] = useState<Culte[]>([]);
  const [offrandes, setOffrandes] = useState<Offrande[]>([]);
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [membres, setMembres] = useState<Membre[]>([]);
  const [presences, setPresences] = useState<Presence[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listCultes(), listOffrandes(), listAnnonces(), listMembres(), listPresences()])
      .then(([c, o, a, m, p]) => {
        setCultes(c);
        setOffrandes(o);
        setAnnonces(a);
        setMembres(m);
        setPresences(p);
      })
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-slate-400 text-sm py-16 justify-center">
        <Loader2 size={18} className="animate-spin" /> Chargement du tableau de bord...
      </div>
    );
  }

  const urgent = annonces.filter((a) => a.priorite === "Urgente");
  const actifs = membres.filter((m) => m.statut === "Actif").length;
  const weeklyAttendance = presences.map((p) => ({ week: cultes.find((c) => c.id === p.culteId)?.date ?? p.culteId, presents: p.papas + p.mamans + p.jeunes + p.enfants + p.visiteurs })).slice(0, 8).reverse();
  const demographics = [
    { name: "Papas", value: presences.reduce((sum, p) => sum + p.papas, 0), color: "#4F6EF7" },
    { name: "Mamans", value: presences.reduce((sum, p) => sum + p.mamans, 0), color: "#8B5CF6" },
    { name: "Jeunes", value: presences.reduce((sum, p) => sum + p.jeunes, 0), color: "#14B8A6" },
    { name: "Enfants", value: presences.reduce((sum, p) => sum + p.enfants, 0), color: "#F59E0B" },
    { name: "Visiteurs", value: presences.reduce((sum, p) => sum + p.visiteurs, 0), color: "#EC4899" },
  ];
  const monthlyOfferings = offrandes.reduce<{ month: string; montant: number }[]>((months, offrande) => {
    const month = offrande.date.slice(0, 7);
    const current = months.find((entry) => entry.month === month);
    if (current) current.montant += offrande.montant;
    else months.push({ month, montant: offrande.montant });
    return months;
  }, []).slice(-6);

  return (
    <div className="space-y-6">
      {urgent.length > 0 && (
        <div className="rounded-2xl bg-rose-50 border border-rose-100 p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-rose-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-rose-700">Annonce urgente</p>
            <p className="text-sm text-rose-600">
              {urgent[0].titre} — {urgent[0].description}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={Church} label="Total des cultes" value={cultes.length} delta={`${cultes.filter((c) => c.statut === "Prévu").length} à venir`} positive gradient="linear-gradient(135deg,#4F6EF7,#6366F1)" />
        <StatCard icon={ClipboardCheck} label="Cultes terminés" value={cultes.filter((c) => c.statut === "Terminé").length} delta="ce trimestre" positive gradient="linear-gradient(135deg,#8B5CF6,#A855F7)" />
        <StatCard icon={Wallet} label="Total des offrandes" value={fmtMoney(offrandes.reduce((s, o) => s + o.montant, 0))} delta={`${offrandes.length} transactions`} positive gradient="linear-gradient(135deg,#14B8A6,#0EA5A6)" />
        <StatCard icon={Users} label="Nombre de membres" value={membres.length} delta={`${actifs} actifs`} positive gradient="linear-gradient(135deg,#F59E0B,#F97316)" />
        <StatCard icon={Megaphone} label="Annonces actives" value={annonces.length} delta={`${urgent.length} urgente(s)`} positive={urgent.length === 0} gradient="linear-gradient(135deg,#EC4899,#F43F5E)" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Présences par semaine" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyAttendance}>
              <defs>
                <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F6EF7" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#4F6EF7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F9", fontSize: 12 }} />
              <Area type="monotone" dataKey="presents" stroke="#4F6EF7" strokeWidth={2.5} fill="url(#ga)" />
            </AreaChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Répartition">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={demographics} dataKey="value" nameKey="name" innerRadius={50} outerRadius={78} paddingAngle={3}>
                {demographics.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F9", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {demographics.map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-slate-500">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                {d.name} · {d.value}
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Offrandes par mois">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyOfferings}>
              <CartesianGrid stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F9", fontSize: 12 }} formatter={(v: number) => fmtMoney(v)} />
              <Bar dataKey="montant" radius={[8, 8, 0, 0]} fill="#14B8A6" />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Activité récente">
          <div className="space-y-3">
            {cultes.length === 0 && <p className="text-sm text-slate-400 py-4 text-center">Aucun culte enregistré pour l'instant.</p>}
            {cultes.slice(0, 3).map((c) => (
              <div key={c.id} className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Church size={14} className="text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-700 dark:text-slate-200 font-medium truncate">{c.theme}</p>
                  <p className="text-slate-400 text-xs">{fmtDate(c.date)} · {c.type}</p>
                </div>
                <Badge tone={c.statut === "Terminé" ? "green" : "blue"}>{c.statut}</Badge>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
