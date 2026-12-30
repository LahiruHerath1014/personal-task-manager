import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Login from './Login'
import ProtectedRoute from '../components/ProtectedRoute'
import { useAuthStore } from '../store/authStore'

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<h1>Dashboard Page</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()

  useAuthStore.setState({
    isAuthenticated: false,
    user: null,
  })
})

describe('Login Component', () => {
    it('should render the login page', () => {
        renderLogin()

        expect(
        screen.getByRole('heading', { name: /welcome back/i }),
        ).toBeInTheDocument()

        expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    })

    it('should reject an invalid email address', async () => {
        const user = userEvent.setup()

        renderLogin()

        await user.type(
        screen.getByLabelText(/email address/i),
        'invalid-email',
        )

        await user.type(
        screen.getByLabelText(/password/i),
        'password123',
        )

        // Trigger the React submit handler directly.
        fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)

        expect(
        await screen.findByRole('alert'),
        ).toHaveTextContent('Please enter a valid email address.')
    })

    it('should reject a password shorter than six characters', async () => {
        const user = userEvent.setup()

        renderLogin()

        await user.type(
        screen.getByLabelText(/email address/i),
        'student@example.com',
        )

        await user.type(
        screen.getByLabelText(/password/i),
        '12345',
        )

        await user.click(screen.getByRole('button', { name: /sign in/i }))

        expect(screen.getByRole('alert')).toHaveTextContent(
        'Password must contain at least 6 characters.',
        )
    })

    it('should login successfully with valid credentials', async () => {
        const user = userEvent.setup()

        renderLogin()

        await user.type(
        screen.getByLabelText(/email address/i),
        'student@example.com',
        )

        await user.type(
        screen.getByLabelText(/password/i),
        'password123',
        )

        await user.click(screen.getByRole('button', { name: /sign in/i }))

        expect(
        await screen.findByRole('heading', { name: 'Dashboard Page' }),
        ).toBeInTheDocument()

        expect(useAuthStore.getState().isAuthenticated).toBe(true)
    })
})

describe('Protected Route', () => {
  it('should redirect unauthenticated users to login', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/login" element={<h1>Login Page</h1>} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<h1>Protected Dashboard</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Login Page' }),
    ).toBeInTheDocument()
  })

  it('should allow authenticated users to access protected routes', () => {
    useAuthStore.setState({
      isAuthenticated: true,
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/login" element={<h1>Login Page</h1>} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<h1>Protected Dashboard</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Protected Dashboard' }),
    ).toBeInTheDocument()
  })
})