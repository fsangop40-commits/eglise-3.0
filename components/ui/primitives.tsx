"use client";

import { LucideIcon, TrendingUp, TrendingDown, Eye, Pencil, Trash2 } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "slate" | "green" | "amber" | "red" | "blue" | "violet";

const tones: Record<Tone, string> = {
  slate: "bg-slate-100 text-slate-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-rose-50 text-rose-600",
  blue: "bg-blue-50 text-blue-600",
  violet: "bg-violet-50 text-violet-600",
};

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  positive,
  gradient,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  delta: string;
  positive: boolean;
  gradient: string;
}) {
  return (
    <div className="rounded-[20px] bg-white dark:bg-slate-900 p-5 shadow-card border border-slate-100 dark:border-slate-800 hover:-translate-y-0.5 transition-transform duration-300">
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: gradient }}>
          <Icon size={20} className="text-white" strokeWidth={2.2} />
        </div>
        <div className={cn("flex items-center gap-1 text-xs font-semibold", positive ? "text-emerald-500" : "text-rose-500")}>
          {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {delta}
        </div>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{value}</p>
      <p className="text-sm text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}

export function SectionCard({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[20px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-card p-5", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export function Field({ label, children, full }: { label: string; children: ReactNode; full?: boolean }) {
  return (
    <div className={full ? "md:col-span-3" : ""}>
      <label className="text-xs font-medium text-slate-500">{label}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export function RowActions({
  onView,
  onEdit,
  onDelete,
}: {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="flex items-center gap-1 justify-end">
      <button onClick={onView} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"><Eye size={14} /></button>
      <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"><Pencil size={14} /></button>
      <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
    </div>
  );
}

export function Table({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="text-left text-xs text-slate-400 border-b border-slate-100 dark:border-slate-800">
            {head.map((h, i) => (
              <th key={i} className="font-semibold py-2 px-1">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-50 dark:border-slate-800/60 last:border-0 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
              {row.map((cell, j) => (
                <td key={j} className="py-3 px-1 text-slate-600 dark:text-slate-300">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
