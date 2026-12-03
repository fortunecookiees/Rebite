import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useEmblaCarousel from 'embla-carousel-react'
import { motion, useReducedMotion } from 'motion/react'

// Sama dengan kunci yang dicek di App.jsx (FirstVisit)
const ONBOARDING_KEY = 'rebite_onboarded'

const SLIDES = [
  {
    title: 'Makanan enak yang belum habis hari ini',
    desc: 'ReBite mengumpulkan makanan surplus dari cafe, bakery, dan restoran di sekitarmu. Masih layak dimakan, harganya jauh lebih hemat.',
    visual: 'plate',
  },
  {
    title: 'Pilih menu, pesan tanpa bayar online',
    desc: 'Cari menu, cek batas waktu ambilnya, lalu checkout. Kamu langsung dapat kode pesanan.',
    visual: 'code',
  },
  {
    title: 'Ambil sendiri, bayar di tempat',
    desc: 'Datang ke merchant sebelum batas waktu, tunjukkan kode pesanan, lalu bayar langsung. Tanpa ongkir, tanpa top up.',
    visual: 'pickup',
  },
  {
    title: 'Punya usaha makanan?',
    desc: 'Daftar sebagai merchant, upload menu surplus, lalu pantau pesanan dan pendapatan dari dashboard.',
    visual: 'merchant',
  },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [emblaRef, emblaApi] = useEmblaCarousel({ duration: 28 })
  const [selected, setSelected] = useState(0)
  const last = selected === SLIDES.length - 1

  // Cukup sekali: setelah halaman ini pernah dibuka, Home tidak mengarahkan ke sini lagi
  useEffect(() => {
    try {
      localStorage.setItem(ONBOARDING_KEY, '1')
    } catch {
      // Penyimpanan browser tidak tersedia
    }
  }, [])

  useEffect(() => {
    if (!emblaApi) return
    const sync = () => setSelected(emblaApi.selectedScrollSnap())
    emblaApi.on('select', sync)
    return () => {
      emblaApi.off('select', sync)
    }
  }, [emblaApi])

  const goTo = useCallback((i) => emblaApi?.scrollTo(i, reduce), [emblaApi, reduce])
  const next = () => (last ? navigate('/', { replace: true }) : emblaApi?.scrollNext(reduce))

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <span className="flex items-center gap-2 font-display text-2xl font-extrabold">
          <img src="/logo.svg" alt="" className="h-8 w-8" />
          ReBite
        </span>
        {!last && (
          <Link to="/" replace className="inline-flex min-h-11 items-center px-3 font-semibold text-coffee hover:text-mocha">
            Lewati
          </Link>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 pb-8 sm:px-6">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex touch-pan-y">
            {SLIDES.map((s, i) => (
              <section
                key={s.title}
                aria-roledescription="slide"
                aria-label={`${i + 1} dari ${SLIDES.length}`}
                className="grid min-w-0 flex-[0_0_100%] items-center gap-6 md:grid-cols-2 md:gap-14"
              >
                <motion.div
                  initial={false}
                  animate={{ opacity: selected === i ? 1 : 0.4, scale: selected === i ? 1 : 0.94 }}
                  transition={{ duration: 0.4 }}
                >
                  <Visual type={s.visual} />
                </motion.div>
                <div className="text-center md:text-left">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-caramel-dark">
                    {i + 1} / {SLIDES.length}
                  </p>
                  <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                    {s.title}
                  </h1>
                  <p className="mt-4 text-lg text-coffee">{s.desc}</p>
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4 md:mt-10 md:flex-row md:justify-between">
          <div className="flex items-center" role="tablist" aria-label="Pilih layar">
            {SLIDES.map((s, i) => (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={selected === i}
                aria-label={`Layar ${i + 1}`}
                onClick={() => goTo(i)}
                className="grid h-11 w-8 place-items-center"
              >
                <span className={`block h-2.5 rounded-full transition-all duration-300 ${selected === i ? 'w-8 bg-mocha' : 'w-2.5 bg-mocha/25'}`} />
              </button>
            ))}
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {last && (
              <Link
                to="/register"
                replace
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-mocha px-7 font-bold text-mocha hover:bg-latte"
              >
                Daftar akun
              </Link>
            )}
            <button
              type="button"
              onClick={next}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-mocha px-8 font-bold text-cream hover:bg-mocha-dark"
            >
              {last ? 'Mulai jelajahi' : 'Lanjut'}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Ilustrasi per layar (memakai elemen visual yang ada di web) ---------- */

function Card({ className = 'bg-mocha', children }) {
  return (
    <div className={`relative mx-auto aspect-square w-full max-w-64 overflow-hidden rounded-[2.5rem] sm:max-w-88 ${className}`}>
      <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cream" />
      <span aria-hidden="true" className="absolute right-16 top-20 h-3 w-3 rounded-full bg-cream" />
      <span aria-hidden="true" className="absolute right-24 top-10 h-2 w-2 rounded-full bg-cream" />
      <div className="absolute inset-0 grid place-items-center p-8">{children}</div>
    </div>
  )
}

function Visual({ type }) {
  if (type === 'plate') {
    return (
      <Card>
        <img src="/logo.svg" alt="" className="h-44 w-44 drop-shadow-[0_12px_24px_rgb(0_0_0/0.35)]" />
        <span className="absolute left-6 top-8 grid h-24 w-24 -rotate-12 place-items-center rounded-full bg-caramel text-center font-display font-extrabold leading-none text-mocha-dark shadow-[3px_3px_0_var(--color-cream)]">
          <span>
            <span className="block text-3xl">-70%</span>
            <span className="text-xs font-bold uppercase">hemat</span>
          </span>
        </span>
      </Card>
    )
  }
  if (type === 'code') {
    return (
      <Card className="bg-latte">
        <div className="w-full space-y-4">
          <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-urgent shadow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            Ambil sebelum 19.30 (35 menit lagi)
          </div>
          <div className="rounded-2xl bg-mocha px-5 py-5 text-center text-cream shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/70">Kode pesanan</p>
            <p className="mt-1 font-display text-2xl font-extrabold tracking-wider">RB67883034B2BA</p>
          </div>
        </div>
      </Card>
    )
  }
  if (type === 'pickup') {
    return (
      <Card className="bg-coffee">
        <div className="flex flex-col items-center gap-4 text-cream">
          <span className="grid h-24 w-24 place-items-center rounded-3xl bg-cream text-mocha">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 10v10h16V10" />
              <path d="M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0" />
              <path d="M10 20v-5h4v5" />
            </svg>
          </span>
          <span className="rounded-full bg-caramel px-5 py-2 font-display text-lg font-extrabold text-mocha-dark">
            Bayar di tempat
          </span>
          <span className="text-sm text-cream/80">Tanpa ongkir · Tanpa top up</span>
        </div>
      </Card>
    )
  }
  return (
    <Card>
      <div className="grid w-full grid-cols-2 gap-3">
        {[
          ['Pesanan baru', '2'],
          ['Siap diambil', '2'],
          ['Total stok', '28'],
          ['Pendapatan', 'Rp96rb'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-cream p-4 text-mocha">
            <p className="text-xs font-semibold text-coffee">{label}</p>
            <p className="mt-1 font-display text-2xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}
