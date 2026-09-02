"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Bell, CheckCircle2, Sun, Moon, LogOut, ChevronDown } from "lucide-react";
import { NAV } from "@/lib/nav";
import { useTheme } from "@/contexts/theme-context";
import { useAuth } from "@/contexts/auth-context";

const notifications = [
  { id: "1", texte: "Le culte de dimanche commence dans 2 heures", date: "il y a 5 min", lu: false },
  { id: "2", texte: "Une nouvelle annonce a été publiée", date: "il y a 1 h", lu: false },
  { id: "3", texte: "Les offrandes du jour ont été enregistrées", date: "il y a 3 h", lu: true },
  { id: "4", texte: "Le rapport mensuel est disponible", date: "hier", lu: true },
];

export default function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const activeLabel = NAV.find((n) => n.href === pathname)?.label ?? "Église Plus";
  const initial = (user?.email?.[0] ?? "A").toUpperCase();

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-100 dark:border-slate-800 px-4 lg:px-8 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button className="lg:hidden text-slate-500" onClick={onOpenMobile}>
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{activeLabel}</h1>
          <p className="text-xs text-slate-400 hidden sm:block">
            Bienvenue, gérez votre église en toute simplicité
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          aria-label="Basculer le mode sombre"
          className="p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl p-2 z-30">
              <p className="px-3 py-2 text-xs font-semibold text-slate-400">Notifications</p>
              {notifications.map((n) => (
                <div key={n.id} className="px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 flex gap-2.5">
                  <CheckCircle2 size={15} className="text-blue-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{n.texte}</p>
                    <p className="text-xs text-slate-400">{n.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button onClick={() => setUserMenuOpen((o) => !o)} className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white text-sm font-semibold">
              {initial}
            </div>
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl p-2 z-30">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{user?.email ?? "Compte"}</p>
              </div>
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <LogOut size={15} />
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
