import { AnimatePresence, motion } from 'framer-motion'
import { createContext, useCallback, useMemo, useState, type PropsWithChildren } from 'react'

type ToastType = 'success' | 'error' | 'info'

type ToastItem = {
  id: string
  type: ToastType
  title: string
  message?: string
}

type ToastContextValue = {
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
}

// eslint-disable-next-line react-refresh/only-export-components
export const ToastContext = createContext<ToastContextValue | null>(null)

function colorFor(type: ToastType) {
  switch (type) {
    case 'success':
      return 'from-emerald-400/25 to-cyan-400/25'
    case 'error':
      return 'from-rose-400/25 to-fuchsia-400/25'
    default:
      return 'from-cyan-400/20 to-violet-400/20'
  }
}

export default function ToastProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<ToastItem[]>([])

  const push = useCallback((type: ToastType, title: string, message?: string) => {
    const id = crypto.randomUUID()
    const item: ToastItem = { id, type, title, message }

    setItems((prev) => [item, ...prev].slice(0, 4))
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id))
    }, 3500)
  }, [])

  const api = useMemo<ToastContextValue>(
    () => ({
      success: (t, m) => push('success', t, m),
      error: (t, m) => push('error', t, m),
      info: (t, m) => push('info', t, m),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col gap-3">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={`pointer-events-auto glass rounded-2xl p-4 bg-gradient-to-r ${colorFor(t.type)}`}
            >
              <div className="text-sm font-semibold">{t.title}</div>
              {t.message ? <div className="mt-1 text-xs text-slate-300">{t.message}</div> : null}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
