"use client";

import { FileBarChart2, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { fmtDate, fmtMoney } from "@/lib/utils";
import { listCultes, listOffrandes, listPresences } from "@/lib/supabase/queries";
import { exportCSV, exportXLSX, exportPDF } from "@/lib/export";
import { useToast } from "@/contexts/toast-context";

const reports = [
  { key: "presence", name: "Rapport de présence", desc: "Statistiques de présence par culte et par catégorie" },
  { key: "financier", name: "Rapport financier", desc: "Détail des offrandes, dîmes et dons spéciaux" },
  { key: "cultes", name: "Rapport des cultes", desc: "Historique complet des cultes et prédications" },
] as const;

export default function RapportsPage() {
  const { showToast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function handleExport(reportKey: string, format: "CSV" | "Excel" | "PDF") {
    setBusy(`${reportKey}-${format}`);
    try {
      if (reportKey === "financier") {
        const offrandes = await listOffrandes();
        const rows = offrandes.map((o) => ({ Date: fmtDate(o.date), Type: o.type, Montant: fmtMoney(o.montant), Méthode: o.methode }));
        if (format === "CSV") exportCSV("rapport-financier", rows);
        if (format === "Excel") await exportXLSX("rapport-financier", rows);
        if (format === "PDF")
          await exportPDF("Rapport financier", ["Date", "Type", "Montant", "Méthode"], offrandes.map((o) => [fmtDate(o.date), o.type, fmtMoney(o.montant), o.methode]));
      } else if (reportKey === "cultes") {
        const cultes = await listCultes();
        const rows = cultes.map((c) => ({ Date: fmtDate(c.date), Heure: c.heure, Type: c.type, Modérateur: c.moderateur, Prédicateur: c.predicateur, Thème: c.theme, Verset: c.verset ?? "", Description: c.description ?? "", Statut: c.statut }));
        if (format === "CSV") exportCSV("rapport-cultes", rows);
        if (format === "Excel") await exportXLSX("rapport-cultes", rows);
        if (format === "PDF")
          await exportPDF("Rapport des cultes", ["Date", "Heure", "Type", "Modérateur", "Prédicateur", "Thème", "Verset", "Description", "Statut"], cultes.map((c) => [fmtDate(c.date), c.heure, c.type, c.moderateur, c.predicateur, c.theme, c.verset ?? "", c.description ?? "", c.statut]));
      } else {
        const [cultes, presences] = await Promise.all([listCultes(), listPresences()]);
        const culteById = new Map(cultes.map((culte) => [culte.id, culte]));
        const rows = presences.map((p) => {
          const culte = culteById.get(p.culteId);
          const total = p.papas + p.mamans + p.jeunes + p.enfants + p.visiteurs;
          return { Culte: culte?.theme ?? p.culteId, Date: culte ? fmtDate(culte.date) : "", Papas: p.papas, Mamans: p.mamans, Jeunes: p.jeunes, Enfants: p.enfants, Visiteurs: p.visiteurs, Total: total };
        });
        if (format === "CSV") exportCSV("rapport-presences", rows);
        if (format === "Excel") await exportXLSX("rapport-presences", rows);
        if (format === "PDF") await exportPDF("Rapport de présence", ["Culte", "Date", "Papas", "Mamans", "Jeunes", "Enfants", "Visiteurs", "Total"], rows.map((row) => [row.Culte, row.Date, row.Papas, row.Mamans, row.Jeunes, row.Enfants, row.Visiteurs, row.Total]));
      }
      showToast(`Export ${format} généré avec succès.`);
    } catch (err: any) {
      showToast(`Erreur : ${err.message}`, "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {reports.map((r) => (
        <div key={r.key} className="rounded-[20px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-card p-5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center mb-3">
            <FileBarChart2 size={18} className="text-white" />
          </div>
          <h4 className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</h4>
          <p className="text-sm text-slate-400 mt-1">{r.desc}</p>
          <div className="flex gap-2 mt-4">
            {(["PDF", "Excel", "CSV"] as const).map((f) => (
              <button
                key={f}
                onClick={() => handleExport(r.key, f)}
                disabled={busy === `${r.key}-${f}`}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1 disabled:opacity-60"
              >
                {busy === `${r.key}-${f}` ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
                {f}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
