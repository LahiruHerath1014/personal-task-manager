
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckSquare, Lock, Mail } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (login(email, password)) {
      navigate('/')
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="brand-icon"><CheckSquare size={25} /></div>
          <span>TaskFlow</span>
        </div>

        <h1>Welcome back</h1>
        <p className="login-subtitle">
          Sign in to manage your tasks and stay productive.
        </p>


        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">Email address</label>
          <div className="input-with-icon">
            <Mail size={18} />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

       { /*
        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">Email address</label>
          <div className="input-with-icon">
            <Mail size={18} />
            <input
              id="email"
              required
            />
          </div>*/}

          <label htmlFor="password">Password</label>
          <div className="input-with-icon">
            <Lock size={18} />
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="primary-button login-submit">
            Sign in
          </button>
        </form>

        <p className="demo-note">
          Demo authentication: use any valid email and a password of at least
          6 characters.
        </p>
      </section>
    </main>
  )
}
