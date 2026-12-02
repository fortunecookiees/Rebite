
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'

const API_BASE_URL = import.meta.env.VITE_API_URL || ''

export default function Login() {
    const navigate = useNavigate()

    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [remember, setRemember] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')

        const cleanEmail = email.trim().toLowerCase()

        if (!cleanEmail || !password) {
            setError('Please enter your email and password.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            setError('Please enter a valid email address.')
            return
        }

        try {
            setLoading(true)

            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: cleanEmail,
                    password,
                }),
            })

            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.')
            }

            if (!data.token || !data.user) {
                throw new Error('Invalid response from server.')
            }

            if (!data.user.id || !['konsumen', 'merchant'].includes(data.user.role)) {
                throw new Error('Invalid user information received from server.')
            }

            // Bersihkan sesi login sebelumnya.
            localStorage.removeItem('rebite_token')
            localStorage.removeItem('rebite_user')
            sessionStorage.removeItem('rebite_token')
            sessionStorage.removeItem('rebite_user')

            // Simpan sesi berdasarkan pilihan Remember Me.
            const storage = remember ? localStorage : sessionStorage

            storage.setItem('rebite_token', data.token)
            storage.setItem('rebite_user', JSON.stringify(data.user))

            // Arahkan pengguna berdasarkan role akun.
            if (data.user.role === 'merchant') {
                navigate('/merchant/dashboard', { replace: true })
            } else {
                navigate('/explore', { replace: true })
            }
        } catch (err) {
            console.error('Login error:', err)

            setError(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server. Please try again.'
                    : err.message || 'Login failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout variant="login">
            <div className="auth-heading">
                <span className="auth-step">YOUR ACCOUNT</span>
                <h1>Welcome back!</h1>
                <p>Enter your details to access your account.</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-field">
                    <label htmlFor="login-email">Email address</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="auth-field">
                    <div className="auth-label-row">
                        <label htmlFor="login-password">Password</label>
                    </div>

                    <div className="auth-password-wrap">
                        <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className="auth-show-password"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                <label className="auth-checkbox">
                    <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                    />
                    <span>Remember me</span>
                </label>

                {error && (
                    <p className="auth-message" role="alert">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? 'Signing In...' : 'Sign In'}
                    {!loading && <span>→</span>}
                </button>
            </form>

            <div className="auth-divider">
                <span>NEW TO REBITE?</span>
            </div>

            <p className="auth-switch">
                Don't have an account?{' '}
                <Link to="/register">Create an account</Link>
            </p>
        </AuthLayout>
    )
}
