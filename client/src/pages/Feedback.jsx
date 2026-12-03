import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api/client.js'

const CATEGORIES = ['Saran', 'Masalah', 'Pujian', 'Lainnya']
const RATING_LABEL = ['', 'Kurang sekali', 'Kurang', 'Cukup', 'Bagus', 'Bagus sekali']

export default function Feedback() {
  const [rating, setRating] = useState(0)
  const [category, setCategory] = useState('Saran')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!rating) return setError('Pilih penilaian bintang dulu, ya.')
    if (message.trim().length < 5) return setError('Ceritakan masukanmu minimal 5 karakter.')

    setSending(true)
    try {
      await apiRequest('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, category, message: message.trim() }),
      })
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-5">
        <div className="rounded-3xl border border-latte bg-white p-8 sm:p-10">
          <img src="/logo.svg" alt="" className="mx-auto h-16 w-16" />
          <h1 className="mt-5 font-display text-3xl font-extrabold">Terima kasih!</h1>
          <p className="mt-2 text-coffee">Masukanmu sudah kami terima dan akan dipakai untuk membuat ReBite lebih baik.</p>
          <Link to="/" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-mocha px-7 font-bold text-cream hover:bg-mocha-dark">
            Kembali ke Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-5 sm:py-14">
      <Link to="/profile" className="text-sm font-semibold text-coffee hover:text-mocha">← Profil</Link>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-caramel-dark">Feedback</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">Bagaimana pengalamanmu?</h1>
      <p className="mt-2 text-coffee">Ceritakan apa yang sudah enak dipakai dan apa yang masih perlu dibenahi.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-7 rounded-3xl border border-latte bg-white p-6 sm:p-8">
        <fieldset>
          <legend className="font-display text-lg font-bold">Penilaian</legend>
          <div className="mt-3 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} bintang`}
                aria-pressed={rating === n}
                className="grid h-12 w-12 place-items-center rounded-full hover:bg-latte"
              >
                <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"
                    fill={n <= rating ? 'var(--color-caramel)' : 'none'}
                    stroke={n <= rating ? 'var(--color-caramel-dark)' : 'var(--color-coffee)'}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
            <span className="ml-2 text-sm font-semibold text-coffee">{RATING_LABEL[rating]}</span>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-lg font-bold">Jenis masukan</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`min-h-11 rounded-full px-5 text-sm font-semibold transition-colors ${
                  category === c ? 'bg-mocha text-cream' : 'bg-cream text-mocha hover:bg-latte'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="feedback-message" className="font-display text-lg font-bold">Ceritakan lebih lanjut</label>
          <textarea
            id="feedback-message"
            rows="5"
            maxLength="1000"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Contoh: Filter kategorinya membantu, tapi aku ingin bisa melihat lokasi toko di peta."
            className="mt-3 w-full rounded-2xl border-2 border-latte bg-cream p-4 text-mocha placeholder:text-coffee/70 focus:border-mocha focus:outline-none"
          />
          <p className="mt-1 text-right text-xs text-coffee">{message.length}/1000</p>
        </div>

        {error && <p role="alert" className="rounded-xl bg-[#f8e4df] p-3 text-sm text-urgent">{error}</p>}

        <button
          type="submit"
          disabled={sending}
          className="min-h-12 w-full rounded-full bg-mocha px-6 font-bold text-cream hover:bg-mocha-dark disabled:opacity-60"
        >
          {sending ? 'Mengirim...' : 'Kirim feedback'}
        </button>
      </form>
    </div>
  )
}
