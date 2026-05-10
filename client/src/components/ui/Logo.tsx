export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-cyan-400/40 via-violet-400/30 to-fuchsia-400/40 border border-glass shadow-glow" />
      <div className="text-left">
        <div className="text-sm font-semibold tracking-wide">Traveloop</div>
        <div className="text-xs text-slate-400">plan • explore • loop</div>
      </div>
    </div>
  )
}
