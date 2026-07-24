export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="relative flex items-center justify-center rounded-2xl shrink-0"
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg,#4F6EF7 0%,#8B5CF6 55%,#14B8A6 100%)",
          boxShadow: "0 6px 16px -4px rgba(79,110,247,0.45)",
        }}
      >
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
          <path d="M11 2h2v9h9v2h-9v9h-2v-9H2v-2h9V2z" fill="white" />
        </svg>
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-[2px]">
          <span className="w-2 h-[3px] rounded-full bg-white/70" />
        </div>
      </div>
      <div className="leading-tight">
        <p className="font-bold text-[15px] tracking-tight text-slate-900 dark:text-white">
          Église Plus
        </p>
        <p className="text-[10px] font-medium text-slate-400 tracking-wide -mt-0.5">
          E+ · Gestion d'église
        </p>
      </div>
    </div>
  );
}
