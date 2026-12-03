
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest, clearAuth, getStoredUser } from '../api/client'
import '../styles/Auth.css'
import DeleteAccount from '../components/DeleteAccount.jsx'

export default function Profile() {
    const navigate = useNavigate()

    const [editing, setEditing] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        business_name: '',
        address: '',
        area: '',
    })

    // Mengambil data profil dari backend.
    useEffect(() => {
        let active = true

        async function loadProfile() {
            try {
                const response = await apiRequest('/api/auth/me')
                const user = response.user || response

                if (!user?.id) {
                    throw new Error('Data profil tidak valid.')
                }

                if (!active) return

                setProfile({
                    name: user.name || '',
                    email: user.email || '',
                    phone: user.phone || '',
                    role: user.role || '',
                    business_name: user.business_name || '',
                    address: user.address || '',
                    area: user.area || '',
                })
            } catch (err) {
                if (!active) return

                setError(err.message || 'Gagal memuat profil.')

                if (err.message?.includes('terhubung ke server')) {
                    return
                }

                if (err.message?.includes('Request dibatalkan')) {
                    return
                }

                if (err.message?.includes('tidak valid')) {
                    clearAuth()
                    window.dispatchEvent(new Event('rebite:logout'))
                    navigate('/login', { replace: true })
                } else if (
                    !localStorage.getItem('rebite_token') &&
                    !sessionStorage.getItem('rebite_token')
                ) {
                    navigate('/login', { replace: true })
                }
            } finally {
                if (active) setLoading(false)
            }
        }

        loadProfile()

        return () => {
            active = false
        }
    }, [navigate])

    function handleChange(e) {
        const { name, value } = e.target

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }))
    }

    // Menyimpan perubahan profil ke database.
    async function handleSave() {
        setError('')
        setSuccess('')

        if (!profile.name.trim()) {
            setError('Nama lengkap wajib diisi.')
            return
        }

        if (!profile.email.trim()) {
            setError('Email wajib diisi.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
            setError('Format email tidak valid.')
            return
        }

        if (profile.role === 'merchant' && !profile.business_name.trim()) {
            setError('Nama bisnis wajib diisi.')
            return
        }

        try {
            setSaving(true)

            const response = await apiRequest('/api/auth/me', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: profile.name.trim(),
                    email: profile.email.trim().toLowerCase(),
                    phone: profile.phone.trim(),
                    business_name: profile.business_name.trim(),
                    address: profile.address.trim(),
                    area: profile.area.trim(),
                }),
            })

            const updatedUser = response.user || response

            setProfile((previous) => ({
                ...previous,
                name: updatedUser.name ?? previous.name,
                email: updatedUser.email ?? previous.email,
                phone: updatedUser.phone ?? previous.phone,
                role: updatedUser.role ?? previous.role,
                business_name: updatedUser.business_name ?? previous.business_name,
                address: updatedUser.address ?? previous.address,
                area: updatedUser.area ?? previous.area,
            }))

            // Perbarui data pengguna yang tersimpan di browser.
            const storedUser = getStoredUser()

            if (storedUser) {
                const updatedStoredUser = {
                    ...storedUser,
                    ...updatedUser,
                }

                for (const storage of [localStorage, sessionStorage]) {
                    if (storage.getItem('rebite_user')) {
                        storage.setItem(
                            'rebite_user',
                            JSON.stringify(updatedStoredUser)
                        )
                    }
                }
            }

            setEditing(false)
            setSuccess('Profil berhasil diperbarui.')
        } catch (err) {
            setError(err.message || 'Gagal menyimpan perubahan profil.')
        } finally {
            setSaving(false)
        }
    }

    function handleLogout() {
        clearAuth()
        window.dispatchEvent(new Event('rebite:logout'))
        navigate('/login', { replace: true })
    }

    const isMerchant = profile.role === 'merchant'

    if (loading) {
        return (
            <main className="profile-page">
                <div className="profile-container">
                    <p>Loading profile...</p>
                </div>
            </main>
        )
    }

    return (
        <main className="profile-page">
            <div className="profile-container">
                <div className="profile-heading">
                    <Link to="/" className="auth-logo">
                        rebite<span>.</span>
                    </Link>
                    <h1>My Profile</h1>
                    <p>Manage your personal information and account details.</p>
                </div>

                <section className="profile-card">
                    <div className="profile-avatar">
                        {profile.name.charAt(0).toUpperCase()}
                    </div>

                    <h2 className="text-2xl font-bold">
                        {profile.name}
                    </h2>

                    <p className="text-sm text-coffee mt-1">
                        {isMerchant ? 'Merchant' : 'Consumer'}
                    </p>

                    {error && (
                        <p className="text-sm text-red-600 mt-3" role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="text-sm text-green-700 mt-3">
                            {success}
                        </p>
                    )}

                    <div className="profile-info">
                        <div>
                            <span>Full Name</span>
                            {editing ? (
                                <input
                                    name="name"
                                    value={profile.name}
                                    onChange={handleChange}
                                    className="w-full rounded border border-latte bg-white p-2 text-sm"
                                />
                            ) : (
                                <strong>{profile.name}</strong>
                            )}
                        </div>

                        <div>
                            <span>Email Address</span>
                            {editing ? (
                                <input
                                    name="email"
                                    type="email"
                                    value={profile.email}
                                    onChange={handleChange}
                                    className="w-full rounded border border-latte bg-white p-2 text-sm"
                                />
                            ) : (
                                <strong>{profile.email}</strong>
                            )}
                        </div>

                        <div>
                            <span>Phone Number</span>
                            {editing ? (
                                <input
                                    name="phone"
                                    value={profile.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    className="w-full rounded border border-latte bg-white p-2 text-sm"
                                />
                            ) : (
                                <strong>{profile.phone || 'Not provided'}</strong>
                            )}
                        </div>

                        <div>
                            <span>Account Type</span>
                            <strong>{isMerchant ? 'Merchant' : 'Consumer'}</strong>
                        </div>

                        {isMerchant && (
                            <>
                                <div>
                                    <span>Business Name</span>
                                    {editing ? (
                                        <input
                                            name="business_name"
                                            value={profile.business_name}
                                            onChange={handleChange}
                                            placeholder="Enter business name"
                                            className="w-full rounded border border-latte bg-white p-2 text-sm"
                                        />
                                    ) : (
                                        <strong>
                                            {profile.business_name || 'Not provided'}
                                        </strong>
                                    )}
                                </div>

                                <div>
                                    <span>Business Address</span>
                                    {editing ? (
                                        <input
                                            name="address"
                                            value={profile.address}
                                            onChange={handleChange}
                                            placeholder="Enter business address"
                                            className="w-full rounded border border-latte bg-white p-2 text-sm"
                                        />
                                    ) : (
                                        <strong>
                                            {profile.address || 'Not provided'}
                                        </strong>
                                    )}
                                </div>

                                <div>
                                    <span>Business Area</span>
                                    {editing ? (
                                        <input
                                            name="area"
                                            value={profile.area}
                                            onChange={handleChange}
                                            placeholder="Enter business area"
                                            className="w-full rounded border border-latte bg-white p-2 text-sm"
                                        />
                                    ) : (
                                        <strong>
                                            {profile.area || 'Not provided'}
                                        </strong>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="profile-actions">
                        {editing ? (
                            <>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(false)
                                        setError('')
                                    }}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => {
                                    setError('')
                                    setSuccess('')
                                    setEditing(true)
                                }}
                            >
                                Edit Profile
                            </button>
                        )}

                        <button
                            className="profile-logout"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </div>
                </section>

                {/* Feedback & hapus akun */}
                <section className="mt-6 space-y-6 rounded-3xl border border-latte bg-white p-6 text-left sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-display text-xl font-bold">Beri feedback</h2>
                            <p className="mt-1 text-sm text-coffee">Ceritakan pengalamanmu memakai ReBite.</p>
                        </div>
                        <Link
                            to="/feedback"
                            className="inline-flex min-h-11 items-center rounded-full bg-caramel px-5 text-sm font-bold text-mocha-dark hover:brightness-105"
                        >
                            Kirim feedback
                        </Link>
                    </div>

                    <div className="border-t border-dashed border-latte pt-6">
                        <h2 className="font-display text-xl font-bold">Hapus akun</h2>
                        <p className="mb-4 mt-1 text-sm text-coffee">Menghapus akun dan data pribadimu dari ReBite.</p>
                        <DeleteAccount />
                    </div>
                </section>
            </div>
        </main>
    )
}
