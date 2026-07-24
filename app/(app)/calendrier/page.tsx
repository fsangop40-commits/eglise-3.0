"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, User, Loader2 } from "lucide-react";
import { SectionCard } from "@/components/ui/primitives";
import { Culte } from "@/lib/types";
import { listCultes } from "@/lib/supabase/queries";
import { useToast } from "@/contexts/toast-context";

export default function CalendrierPage() {
  const { showToast } = useToast();
  const [cultes, setCultes] = useState<Culte[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listCultes()
      .then(setCultes)
      .catch((e) => showToast(`Erreur de chargement : ${e.message}`, "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const events = cultes.filter((c) => c.statut !== "Terminé");
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const eventDays = new Set(events.map((e) => new Date(e.date).getDate()));
  const today = now.getDate();
  const monthLabel = now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <SectionCard title={monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)} className="lg:col-span-2">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 mb-2">
          {["D", "L", "M", "M", "J", "V", "S"].map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => (
            <div
              key={d}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium ${
                d === today
                  ? "bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-500/20"
                  : eventDays.has(d)
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {d}
              {eventDays.has(d) && d !== today && <span className="w-1 h-1 rounded-full bg-blue-500 mt-0.5" />}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Cultes à venir">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm py-6 justify-center">
            <Loader2 size={16} className="animate-spin" /> Chargement...
          </div>
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">Aucun culte à venir pour l'instant.</p>
        ) : (
          <div className="space-y-3">
            {events.map((e) => (
              <div key={e.id} className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{e.theme}</p>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1.5">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {e.heure}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={12} />
                    Temple principal
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <User size={12} />
                  {e.predicateur}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
