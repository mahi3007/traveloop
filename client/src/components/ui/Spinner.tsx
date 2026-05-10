function sizeClass(size: number) {
  switch (size) {
    case 12:
      return 'h-3 w-3'
    case 16:
      return 'h-4 w-4'
    case 20:
      return 'h-5 w-5'
    case 24:
      return 'h-6 w-6'
    default:
      return 'h-4 w-4'
  }
}

export default function Spinner({ size = 16 }: { size?: number }) {
  return (
    <div
      className={`inline-block animate-spin rounded-full border-2 border-white/30 border-t-white/80 ${sizeClass(size)}`}
      aria-label="Loading"
    />
  )
}
