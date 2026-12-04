import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Lock, Mail, LogIn, UserPlus, Cpu } from 'lucide-react'

export default function Login() {
  const { user, login, register, error, loading, hydrate } = useAuthStore()
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = isSignup ? await register(email, password) : await login(email, password)
    if (ok) navigate('/', { replace: true })
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card iris-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <div className="auth-brand" style={{ color: 'var(--teal)' }}>
          <Cpu size={24} />
          <span className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '.12em' }}>IRIS</span>
        </div>
        <p className="auth-tagline">Describe a strategy in plain English. Get a full tearsheet.</p>

        <h1 className="font-mono" style={{ fontSize: '1.05rem', margin: 0, color: 'var(--text-primary)' }}>
          {isSignup ? 'Create account' : 'Sign in'}
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label className="font-mono" style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            Email
            <div className="iris-input" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
              <Mail size={16} color="var(--text-secondary)" aria-hidden />
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="quant@firm.com"
                style={{ background: 'transparent', border: 'none', width: '100%' }}
                required
              />
            </div>
          </label>

          <label className="font-mono" style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            Password
            <div className="iris-input" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
              <Lock size={16} color="var(--text-secondary)" aria-hidden />
              <input
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={isSignup ? 8 : undefined}
                style={{ background: 'transparent', border: 'none', width: '100%' }}
                required
              />
            </div>
          </label>

          {error && (
            <div role="alert" className="iris-card" style={{ borderColor: 'rgba(255,68,102,0.35)', background: 'rgba(255,68,102,0.06)', padding: '0.75rem' }}>
              <p className="font-mono" style={{ color: 'var(--accent-red)', fontSize: '0.8125rem', margin: 0 }}>{error}</p>
            </div>
          )}

          <button className="iris-btn iris-btn-primary font-mono" type="submit" disabled={loading}>
            {loading ? 'Working…' : isSignup ? (<><UserPlus size={16} /> Create account</>) : (<><LogIn size={16} /> Sign in</>)}
          </button>
        </form>

        <button type="button" className="iris-btn iris-btn-secondary font-mono" onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? 'Have an account? Sign in' : 'Need an account? Create one'}
        </button>
      </div>
    </div>
  )
}
