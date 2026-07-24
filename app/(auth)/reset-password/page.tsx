"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, KeyRound, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/login"), 2000);
  }

  if (done) {
    return (
      <div className="text-center py-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={22} className="text-emerald-500" />
        </div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Mot de passe mis à jour</h1>
        <p className="text-sm text-slate-400 mt-2">Redirection vers la page de connexion...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Nouveau mot de passe</h1>
      <p className="text-sm text-slate-400 mt-1 mb-6">Choisis un nouveau mot de passe pour ton compte.</p>

      {error && <div className="rounded-xl bg-rose-50 text-rose-600 text-sm px-3 py-2.5 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-500">Nouveau mot de passe</label>
          <div className="relative mt-1">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input pl-9" />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500">Confirmer le mot de passe</label>
          <div className="relative mt-1">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input required type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" className="input pl-9" />
          </div>
        </div>
        <button
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold py-2.5 rounded-xl shadow-lg shadow-blue-500/20 hover:opacity-90 transition disabled:opacity-60"
        >
          <KeyRound size={15} />
          {loading ? "Mise à jour..." : "Réinitialiser le mot de passe"}
        </button>
      </form>
    </div>
  );
}
