import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthCard from '../components/auth/AuthCard'
import Button from '../components/ui/Button'
import PageTransition from '../components/ui/PageTransition'
import Spinner from '../components/ui/Spinner'
import TextInput from '../components/ui/TextInput'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import AuthLayout from '../layouts/AuthLayout'
import { SignupSchema } from '../lib/authValidation'

export default function SignupPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { status, signup } = useAuth()

  const [name, setName] = useState('Demo Traveler')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (status === 'authenticated') {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate, status])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    setFieldErrors({})

    const parsed = SignupSchema.safeParse({ name, email, password })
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
      await signup({ name, email, password })
      toast.success('Account created', 'Welcome to Traveloop.')
      navigate('/dashboard', { replace: true })
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const message = (err as any)?.response?.data?.message ?? 'Signup failed. Please try again.'
      setFormError(message)
      toast.error('Signup failed', message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      subtitle="Create an account and start looping your trips."
      footer={{ text: 'Already have an account?', linkText: 'Login', to: '/login' }}
    >
      <PageTransition>
        <AuthCard
          title="Signup"
          subtitle="Create your account • encrypted password • JWT session"
          topRight={
            <div className="hidden rounded-full border border-glass bg-white/[0.06] px-3 py-1 text-xs text-slate-300 md:block">
              ✦ New journey
            </div>
          }
        >
          <form className="grid gap-4" onSubmit={onSubmit}>
            <TextInput
              label="Name"
              value={name}
              onChange={setName}
              autoComplete="name"
              error={fieldErrors.name}
              disabled={busy}
            />

            <TextInput
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              error={fieldErrors.email}
              disabled={busy}
            />

            <TextInput
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              error={fieldErrors.password}
              disabled={busy}
            />

            {formError ? <div className="text-sm text-rose-300">{formError}</div> : null}

            <Button type="submit" variant="primary" disabled={busy} className="w-full">
              {busy ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size={16} /> Creating…
                </span>
              ) : (
                'Create account'
              )}
            </Button>

            <div className="text-xs text-slate-500">
              Password tips: 8+ chars, 1 uppercase, 1 number.
            </div>

            <div className="text-sm text-slate-400">
              By continuing, you agree to a simple demo app flow.{' '}
              <Link className="text-cyan-300 hover:text-cyan-200" to="/login">
                Back to login
              </Link>
            </div>
          </form>
        </AuthCard>
      </PageTransition>
    </AuthLayout>
  )
}
