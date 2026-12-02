
// Pusat request API ReBite

const API_BASE_URL = import.meta.env.VITE_API_URL || ''

export function getAuthToken() {
    try {
        return (
            localStorage.getItem('rebite_token') ||
            sessionStorage.getItem('rebite_token') ||
            ''
        )
    } catch {
        return ''
    }
}

export function getStoredUser() {
    for (const storage of [localStorage, sessionStorage]) {
        try {
            const user = JSON.parse(storage.getItem('rebite_user') || 'null')

            if (user?.id) return user
        } catch {
            // Abaikan data sesi yang tidak valid.
        }
    }

    return null
}

export function clearAuth() {
    try {
        localStorage.removeItem('rebite_token')
        localStorage.removeItem('rebite_user')
        sessionStorage.removeItem('rebite_token')
        sessionStorage.removeItem('rebite_user')
    } catch {
        // Abaikan jika penyimpanan browser tidak tersedia.
    }
}

export async function apiRequest(path, options = {}) {
    const token = getAuthToken()

    const headers = {
        ...options.headers,
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    let response

    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers,
        })
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Request dibatalkan.')
        }

        throw new Error('Tidak dapat terhubung ke server. Silakan coba lagi.')
    }

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        if (response.status === 401) {
            clearAuth()

            // Beri tahu aplikasi bahwa sesi sudah tidak berlaku.
            window.dispatchEvent(new Event('rebite:unauthorized'))
        }

        throw new Error(
            data.message || 'Terjadi kesalahan. Silakan coba lagi.'
        )
    }

    return data
}
