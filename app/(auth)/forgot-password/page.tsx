"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Send, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="text-center py-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={22} className="text-emerald-500" />
        </div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Email envoyé</h1>
        <p className="text-sm text-slate-400 mt-2">
          Si un compte existe pour {email}, un lien de réinitialisation vient d'être envoyé. Vérifie ta boîte de réception.
        </p>
        <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 mt-5 hover:underline">
          <ArrowLeft size={14} />
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-600 mb-4">
        <ArrowLeft size={13} />
        Retour
      </Link>
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Mot de passe oublié</h1>
      <p className="text-sm text-slate-400 mt-1 mb-6">
        Indique ton email, on t'envoie un lien pour créer un nouveau mot de passe.
      </p>

      {error && <div className="rounded-xl bg-rose-50 text-rose-600 text-sm px-3 py-2.5 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-500">Adresse email</label>
          <div className="relative mt-1">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="toi@eglise.org"
              className="input pl-9"
            />
          </div>
        </div>
        <button
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold py-2.5 rounded-xl shadow-lg shadow-blue-500/20 hover:opacity-90 transition disabled:opacity-60"
        >
          <Send size={15} />
          {loading ? "Envoi..." : "Envoyer le lien"}
        </button>
      </form>
    </div>
  );
}
