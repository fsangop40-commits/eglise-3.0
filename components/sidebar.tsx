"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV } from "@/lib/nav";
import Logo from "./logo";

export default function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "fixed lg:sticky top-0 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 z-40 transition-transform duration-300 flex flex-col",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <Logo />
        <button className="lg:hidden text-slate-400" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = pathname === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onClose}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition",
                active
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-500/20"
                  : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100"
              )}
            >
              <Icon size={17} strokeWidth={2} />
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800">
        <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-violet-50 dark:from-slate-800 dark:to-slate-800 p-3.5">
          <Sparkles size={16} className="text-violet-500 mb-1.5" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Église Plus</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Connecté à Supabase — données en temps réel</p>
        </div>
      </div>
    </aside>
  );
}
