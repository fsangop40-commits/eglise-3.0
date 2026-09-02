"use client";

import { ChevronRight } from "lucide-react";
import { SectionCard } from "@/components/ui/primitives";
import { useTheme } from "@/contexts/theme-context";
import { useAuth } from "@/contexts/auth-context";

const roles = [
  { name: "Administrateur", desc: "Accès complet à tous les modules et paramètres" },
  { name: "Pasteur", desc: "Accès aux cultes, membres, rapports et annonces" },
  { name: "Trésorier", desc: "Accès aux offrandes et rapports financiers" },
  { name: "Secrétaire", desc: "Gestion des membres, cultes et annonces" },
  { name: "Lecteur", desc: "Consultation uniquement, aucune modification" },
];

export default function ParametresPage() {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();

  return (
    <div className="space-y-6">
      <SectionCard title="Compte">
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{user?.email ?? "Non connecté"}</p>
            <p className="text-xs text-slate-400">Connecté via Supabase Auth</p>
          </div>
          <button onClick={signOut} className="text-xs font-semibold text-rose-600 hover:underline">
            Se déconnecter
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Rôles et permissions">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {roles.map((r, i) => (
            <div key={i} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{r.name}</p>
                <p className="text-xs text-slate-400">{r.desc}</p>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Apparence">
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Mode sombre</p>
            <p className="text-xs text-slate-400">Basculer entre thème clair et sombre</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`w-11 h-6 rounded-full relative transition-colors ${theme === "dark" ? "bg-blue-600" : "bg-slate-200"}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-transform ${theme === "dark" ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
