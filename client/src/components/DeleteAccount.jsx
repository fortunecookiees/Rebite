import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest, clearAuth } from '../api/client.js'

// Bagian "Hapus akun" di halaman Profil. Wajib konfirmasi password.
export default function DeleteAccount() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete(e) {
    e.preventDefault()
    setError('')
    if (!password) return setError('Masukkan password untuk konfirmasi.')

    setDeleting(true)
    try {
      await apiRequest('/api/auth/me', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      clearAuth()
      window.dispatchEvent(new Event('rebite:logout'))
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center rounded-full border-2 border-urgent/40 px-5 text-sm font-bold text-urgent hover:bg-[#f8e4df]"
      >
        Hapus akun
      </button>
    )
  }

  return (
    <form onSubmit={handleDelete} className="rounded-2xl border-2 border-urgent/30 bg-[#fbeeea] p-5">
      <h3 className="font-display text-lg font-bold text-urgent">Hapus akun secara permanen?</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mocha">
        <li>Kamu tidak bisa login lagi dengan akun ini.</li>
        <li>Data pribadimu (nama, email, nomor HP) dihapus.</li>
        <li>Riwayat pesanan yang sudah ada tetap tersimpan tanpa data pribadimu, supaya catatan transaksi merchant/konsumen lain tidak rusak.</li>
        <li>Pesanan yang masih berjalan harus selesai atau dibatalkan dulu.</li>
      </ul>
      <label htmlFor="delete-password" className="mt-4 block text-sm font-semibold">Ketik password untuk konfirmasi</label>
      <input
        id="delete-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-2 min-h-11 w-full rounded-xl border-2 border-latte bg-white px-4 focus:border-urgent focus:outline-none"
      />
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-urgent">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={deleting}
          className="min-h-11 rounded-full bg-urgent px-5 text-sm font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {deleting ? 'Menghapus...' : 'Ya, hapus akun saya'}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            setPassword('')
            setError('')
          }}
          disabled={deleting}
          className="min-h-11 rounded-full px-5 text-sm font-bold text-mocha hover:bg-latte"
        >
          Batal
        </button>
      </div>
    </form>
  )
}
