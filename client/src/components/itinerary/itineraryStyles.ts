export function accentClasses(accent: 'cyan' | 'violet' | 'fuchsia') {
  switch (accent) {
    case 'cyan':
      return {
        ring: 'ring-cyan-400/20',
        glow: 'bg-cyan-400/15',
        text: 'text-cyan-200',
        badge: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200',
      }
    case 'violet':
      return {
        ring: 'ring-violet-400/20',
        glow: 'bg-violet-400/15',
        text: 'text-violet-200',
        badge: 'border-violet-400/25 bg-violet-400/10 text-violet-200',
      }
    default:
      return {
        ring: 'ring-fuchsia-400/20',
        glow: 'bg-fuchsia-400/15',
        text: 'text-fuchsia-200',
        badge: 'border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200',
      }
  }
}

export function tagBadge(tag: string) {
  switch (tag) {
    case 'Food':
      return 'border-amber-400/25 bg-amber-400/10 text-amber-200'
    case 'Culture':
      return 'border-sky-400/25 bg-sky-400/10 text-sky-200'
    case 'Nature':
      return 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
    case 'Transit':
      return 'border-slate-400/25 bg-slate-400/10 text-slate-200'
    default:
      return 'border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200'
  }
}
