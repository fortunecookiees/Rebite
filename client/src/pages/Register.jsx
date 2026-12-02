
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'

const API_BASE_URL = import.meta.env.VITE_API_URL || ''

export default function Register() {
    const navigate = useNavigate()

    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'konsumen',
        phone: '',
        business_name: '',
        address: '',
        area: '',
    })

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    function handleChange(e) {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))

        setError('')
        setSuccess('')
    }

    async function handleSubmit(e) {
        e.preventDefault()

        setError('')
        setSuccess('')

        const cleanName = form.name.trim()
        const cleanEmail = form.email.trim().toLowerCase()

        if (
            !cleanName ||
            !cleanEmail ||
            !form.password ||
            !form.confirmPassword
        ) {
            setError('Please complete all required fields.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            setError('Please enter a valid email address.')
            return
        }

        if (form.password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        if (
            form.role === 'merchant' &&
            (
                !form.business_name.trim() ||
                !form.address.trim() ||
                !form.area.trim()
            )
        ) {
            setError('Please complete your business information.')
            return
        }

        const payload = {
            name: cleanName,
            email: cleanEmail,
            password: form.password,
            role: form.role,
            phone: form.phone.trim(),
            business_name: form.role === 'merchant'
                ? form.business_name.trim()
                : null,
            address: form.role === 'merchant'
                ? form.address.trim()
                : null,
            area: form.role === 'merchant'
                ? form.area.trim()
                : form.area.trim(),
        }

        try {
            setLoading(true)

            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.')
            }

            setSuccess('Account created successfully. Redirecting to login...')

            setTimeout(() => {
                navigate('/login', {
                    replace: true,
                    state: {
                        registeredEmail: cleanEmail,
                    },
                })
            }, 1200)
        } catch (err) {
            console.error('Register error:', err)

            setError(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server. Please try again.'
                    : err.message || 'Registration failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout variant="register">
            <div className="auth-heading">
                <span className="auth-step">CREATE YOUR ACCOUNT</span>

                <h1>Join Rebite.</h1>

                <p>
                    Create an account and start making a difference.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-field">
                    <label htmlFor="register-name">Full Name</label>

                    <input
                        id="register-name"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange}
                        autoComplete="name"
                        required
                    />
                </div>

                <div className="auth-field">
                    <label htmlFor="register-email">Email Address</label>

                    <input
                        id="register-email"
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="auth-field">
                    <label htmlFor="register-phone">Phone Number</label>

                    <input
                        id="register-phone"
                        name="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={form.phone}
                        onChange={handleChange}
                        autoComplete="tel"
                    />
                </div>

                <div className="auth-field">
                    <label htmlFor="register-password">Password</label>

                    <div className="auth-password-wrap">
                        <input
                            id="register-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Minimum 8 characters"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <div className="auth-label-row">
                        <label htmlFor="register-confirm">
                            Confirm Password
                        </label>

                        <button
                            type="button"
                            className="auth-text-button"
                            onClick={() => setShowPassword((prev) => !prev)}
                        >
                            {showPassword ? 'Hide password' : 'Show password'}
                        </button>
                    </div>

                    <input
                        id="register-confirm"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Re-enter your password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                    />
                </div>

                <div className="auth-field">
                    <label htmlFor="register-role">Account Type</label>

                    <select
                        id="register-role"
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                    >
                        <option value="konsumen">Consumer</option>
                        <option value="merchant">Merchant</option>
                    </select>
                </div>

                {form.role === 'merchant' && (
                    <>
                        <div className="auth-field">
                            <label htmlFor="register-business">
                                Business Name
                            </label>

                            <input
                                id="register-business"
                                name="business_name"
                                type="text"
                                placeholder="Enter your business name"
                                value={form.business_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-address">
                                Business Address
                            </label>

                            <input
                                id="register-address"
                                name="address"
                                type="text"
                                placeholder="Enter your business address"
                                value={form.address}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-area">
                                Business Area
                            </label>

                            <input
                                id="register-area"
                                name="area"
                                type="text"
                                placeholder="Example: Jakarta Selatan"
                                value={form.area}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </>
                )}

                {error && (
                    <p className="auth-message" role="alert">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="auth-message" role="status">
                        {success}
                    </p>
                )}

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? 'Creating Account...' : 'Create Account'}
                    {!loading && <span>→</span>}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account?{' '}
                <Link to="/login">Sign in</Link>
            </p>
        </AuthLayout>
    )
}
