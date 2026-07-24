import Logo from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8FC] dark:bg-[#0B0F1A] p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-60 dark:opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 15% 15%, rgba(79,110,247,0.15), transparent 40%), radial-gradient(circle at 85% 85%, rgba(20,184,166,0.15), transparent 40%)",
        }}
      />
      <div className="w-full max-w-md relative">
        <div className="flex justify-center mb-8">
          <Logo size={44} />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[24px] shadow-card p-7 sm:p-8">
          {children}
        </div>
        <p className="text-center text-xs text-slate-400 mt-6">
          © {new Date().getFullYear()} Église Plus — Gestion d'église simplifiée
        </p>
      </div>
    </div>
  );
}
