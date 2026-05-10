import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthCard from '../components/auth/AuthCard'
import Button from '../components/ui/Button'
import PageTransition from '../components/ui/PageTransition'
import Spinner from '../components/ui/Spinner'
import TextInput from '../components/ui/TextInput'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import AuthLayout from '../layouts/AuthLayout'
import { LoginSchema } from '../lib/authValidation'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation() as unknown as { state?: { from?: string } }
  const toast = useToast()
  const { status, login } = useAuth()

  const [email, setEmail] = useState('demo@traveloop.app')
  const [password, setPassword] = useState('Password123!')
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const redirectTo = useMemo(() => location.state?.from ?? '/dashboard', [location.state])

  useEffect(() => {
    if (status === 'authenticated') {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate, status])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    setFieldErrors({})

    const parsed = LoginSchema.safeParse({ email, password })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!errs[key]) errs[key] = issue.message
      }
      setFieldErrors(errs)
      return
    }

    setBusy(true)
    try {
      await login({ email, password })
      toast.success('Welcome back', 'Session verified and ready.')
      navigate(redirectTo, { replace: true })
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const message = (err as any)?.response?.data?.message ?? 'Login failed. Please try again.'
      setFormError(message)
      toast.error('Login failed', message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      subtitle="Welcome back. Your next itinerary is waiting."
      footer={{ text: "Don't have an account?", linkText: 'Create one', to: '/signup' }}
    >
      <PageTransition>
        <AuthCard
          title="Login"
          subtitle="Secure JWT session • premium glass UI"
          topRight={
            <div className="hidden rounded-full border border-glass bg-white/[0.06] px-3 py-1 text-xs text-slate-300 md:block">
              ✦ Passport-ready
            </div>
          }
        >
          <form className="grid gap-4" onSubmit={onSubmit}>
            <TextInput
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={setEmail}
              error={fieldErrors.email}
              disabled={busy}
            />

            <TextInput
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              error={fieldErrors.password}
              disabled={busy}
            />

            {formError ? <div className="text-sm text-rose-300">{formError}</div> : null}

            <Button type="submit" variant="primary" disabled={busy} className="w-full">
              {busy ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size={16} /> Signing in…
                </span>
              ) : (
                'Sign in'
              )}
            </Button>

            <div className="glass rounded-2xl p-4">
              <div className="text-xs text-slate-400">Demo credentials</div>
              <div className="mt-2 text-xs text-slate-300">
                <div>
                  Email: <span className="text-slate-100">demo@traveloop.app</span>
                </div>
                <div>
                  Password: <span className="text-slate-100">Password123!</span>
                </div>
              </div>
            </div>

            <div className="text-sm text-slate-400">
              Prefer to start fresh?{' '}
              <Link className="text-cyan-300 hover:text-cyan-200" to="/signup">
                Sign up
              </Link>
            </div>
          </form>
        </AuthCard>
      </PageTransition>
    </AuthLayout>
  )
}
