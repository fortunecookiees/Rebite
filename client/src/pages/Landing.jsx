import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import Reveal from '../components/Reveal.jsx'

const APP_URL = 'https://rebite-technopreneurship.vercel.app'

const FEATURES = [
  {
    icon: 'tag',
    title: 'Diskon hingga 70%',
    desc: 'Roti, nasi, dan kue yang masih fresh, dengan harga yang bikin dompet tetap aman sampai akhir bulan.',
  },
  {
    icon: 'cash',
    title: 'Bayar pas ambil',
    desc: 'Tanpa top up, tanpa ongkir. Pesan di web, datang ke tokonya, lalu bayar langsung ke merchant.',
  },
  {
    icon: 'clock',
    title: 'Tahu kapan harus datang',
    desc: 'Setiap menu punya batas waktu ambil. Label merah muncul kalau waktunya tinggal sebentar, jadi kamu nggak kelewatan.',
  },
  {
    icon: 'ticket',
    title: 'Satu kode, makanan di tangan',
    desc: 'Setelah pesan, kamu dapat kode pesanan. Tunjukkan ke merchant, makananmu langsung diserahkan.',
  },
  {
    icon: 'search',
    title: 'Semua menu surplus, satu tempat',
    desc: 'Cari menu dari berbagai cafe, bakery, dan warung di sekitarmu. Filter kategori dan harga, lalu urutkan dari yang paling segera diambil.',
  },
  {
    icon: 'store',
    title: 'Sisa produksi jadi pemasukan',
    desc: 'Upload menu surplus dalam semenit, lalu pantau pesanan dan pendapatan dari dashboard. Makanan terjual, food waste berkurang.',
    merchant: true,
  },
]

const STEPS = [
  ['Pesan', 'Pilih menu surplus, checkout tanpa bayar online, dan dapat kode pesanan.'],
  ['Ambil', 'Datang ke merchant sebelum batas waktu, tunjukkan kode pesananmu.'],
  ['Bayar di tempat', 'Bayar langsung ke merchant. Makanan selamat, dompet juga.'],
]

export default function Landing() {
  const reduce = useReducedMotion()
  const enter = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: 'easeOut', delay },
  })

  return (
    <div className="overflow-x-hidden">
      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-5 md:grid-cols-[1.15fr_1fr] md:pb-24 md:pt-16">
        <div>
          <motion.p {...enter()} className="inline-flex items-center gap-2 rounded-full bg-latte px-3 py-1 text-xs font-bold uppercase tracking-wide">
            <span className="h-2 w-2 rounded-full bg-caramel" aria-hidden="true" />
            Marketplace makanan surplus
          </motion.p>
          <motion.h1
            {...enter(0.08)}
            className="mt-5 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Good food deserves another bite.
          </motion.h1>
          <motion.p {...enter(0.16)} className="mt-6 max-w-xl text-lg text-coffee">
            Makanan enak dari cafe, bakery, dan restoran di sekitarmu, dengan harga lebih hemat. Pesan online,
            ambil sendiri, bayar di tempat.
          </motion.p>
          <motion.div {...enter(0.24)} className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-mocha px-7 font-bold text-cream hover:bg-mocha-dark"
            >
              Coba sekarang
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </motion.div>
          <motion.div {...enter(0.32)} className="mt-6">
            <StoreBadges />
          </motion.div>
        </div>

        <motion.div {...enter(0.2)}>
          <HeroVisual />
        </motion.div>
      </section>

      {/* ---------- Fitur andalan ---------- */}
      <section className="bg-white/60 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-5">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-caramel-dark">Kenapa ReBite</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Hemat buat kamu, untung buat merchant.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {FEATURES.map((f, i) => (
              <Reveal
                key={f.title}
                delay={(i % 3) * 0.08}
                className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 ${
                  f.merchant ? 'bg-mocha text-cream' : 'border border-latte bg-white'
                }`}
              >
                {f.merchant && <Bite />}
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-12 w-12 place-items-center rounded-2xl ${
                      f.merchant ? 'bg-caramel text-mocha-dark' : 'bg-latte text-mocha'
                    }`}
                  >
                    <FeatureIcon name={f.icon} />
                  </span>
                  {f.merchant && (
                    <span className="rounded-full bg-cream/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide">
                      Untuk merchant
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-display text-xl font-bold">{f.title}</h3>
                <p className={`mt-2 leading-relaxed ${f.merchant ? 'text-cream/80' : 'text-coffee'}`}>{f.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Cara pesan ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-5 md:py-24">
        <Reveal className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-caramel-dark">Cara pesan</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Pesan, ambil, bayar di tempat.
          </h2>
        </Reveal>
        <ol className="relative mt-12 grid gap-5 md:grid-cols-3">
          {/* Garis penghubung di desktop */}
          <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-caramel/60 md:block" />
          {STEPS.map(([title, desc], i) => (
            <Reveal as="li" key={title} delay={i * 0.12} className="relative flex flex-col items-center text-center">
              <span className="relative grid h-14 w-14 place-items-center rounded-full bg-caramel font-display text-2xl font-extrabold text-mocha-dark shadow-[3px_3px_0_var(--color-mocha)]">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold">{title}</h3>
              <p className="mt-2 max-w-xs text-coffee">{desc}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Ajakan merchant ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-5">
        <Reveal className="relative overflow-hidden rounded-4xl bg-coffee px-6 py-12 text-cream sm:px-12 md:py-16">
          <Bite large />
          <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-bold uppercase tracking-wide text-mocha">
                Untuk merchant
              </p>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Punya cafe, bakery, atau restoran?
              </h2>
              <p className="mt-4 max-w-lg text-lg text-cream/85">
                Ubah sisa produksi jadi pemasukan. Upload menu surplus dalam semenit, pelanggan datang
                mengambilnya sendiri.
              </p>
              <Link
                to="/register"
                className="mt-7 inline-flex min-h-12 items-center rounded-full bg-caramel px-7 font-bold text-mocha-dark hover:brightness-105"
              >
                Gabung jadi merchant
              </Link>
            </div>
            <ul className="grid gap-2 font-display text-lg font-bold">
              {['Kurangi food waste', 'Dapat pelanggan baru', 'Pesanan rapi lewat kode'].map((t) => (
                <li key={t} className="flex items-center gap-3 rounded-full bg-cream px-5 py-3 text-mocha">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-caramel-dark)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* ---------- Unduh aplikasi ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-5 md:py-24">
        <Reveal className="flex flex-col items-center">
          <img src="/logo.svg" alt="" className="h-16 w-16" />
          <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Segera hadir di genggamanmu.
          </h2>
          <div className="mt-8">
            <StoreBadges center />
          </div>
          <p className="mt-5 text-sm text-coffee">Aplikasi mobile segera hadir. Coba prototipenya sekarang di web.</p>
        </Reveal>
      </section>
    </div>
  )
}

/* ---------- Komponen kecil ---------- */

// Badge toko aplikasi resmi. Tinggi disamakan, bentuk & warna tidak diubah.
function StoreBadges({ center = false }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${center ? 'justify-center' : ''}`}>
      <a href={APP_URL} className="inline-block rounded-lg transition-transform hover:-translate-y-0.5">
        <img src="/badges/google-play.png" alt="Pradaftar di Google Play" className="h-12 w-auto" />
      </a>
      <a href={APP_URL} className="inline-block rounded-lg transition-transform hover:-translate-y-0.5">
        <img src="/badges/app-store.svg" alt="Download on the App Store" className="h-12 w-auto" />
      </a>
    </div>
  )
}

// Motif khas ReBite: sudut kanan atas "tergigit"
function Bite({ large = false }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${
        large ? '-right-10 -top-10 h-32 w-32 sm:h-40 sm:w-40' : '-right-8 -top-8 h-20 w-20'
      }`}
    >
      <span className="absolute inset-0 rounded-full bg-cream" />
      <span className="absolute -bottom-3 left-2 h-3 w-3 rounded-full bg-cream" />
      <span className="absolute -left-3 bottom-6 h-2 w-2 rounded-full bg-cream" />
    </span>
  )
}

// Ilustrasi hero: piring tergigit + stiker info yang ada di web
function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] bg-mocha">
        <Bite large />
        <span aria-hidden="true" className="absolute bottom-8 left-8 h-24 w-24 rounded-full border-2 border-dashed border-cream/15" />
      </div>

      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          animate={{ rotate: [0, 4, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <img src="/logo.svg" alt="" className="h-52 w-52 drop-shadow-[0_12px_24px_rgb(0_0_0/0.35)] sm:h-60 sm:w-60" />
        </motion.div>
      </div>

      {/* Stiker diskon */}
      <motion.span
        animate={{ rotate: [-12, -6, -12] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-2 top-10 grid h-24 w-24 place-items-center rounded-full bg-caramel text-center font-display font-extrabold leading-none text-mocha-dark shadow-[3px_3px_0_var(--color-cream)] sm:-left-6 sm:h-28 sm:w-28"
      >
        <span>
          <span className="block text-3xl sm:text-4xl">-70%</span>
          <span className="text-xs font-bold uppercase">hemat</span>
        </span>
      </motion.span>

      {/* Label batas ambil */}
      <span className="absolute -right-1 top-1/2 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-urgent shadow-lg sm:-right-6">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span>
          Ambil sebelum 19.30
          <span className="block text-xs font-medium">(35 menit lagi)</span>
        </span>
      </span>

      {/* Kode pesanan */}
      <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-latte px-5 py-3 text-center shadow-lg">
        <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-coffee">Kode pesanan</span>
        <span className="font-display text-lg font-extrabold tracking-wider">RB67883034B2BA</span>
      </span>
    </div>
  )
}

function FeatureIcon({ name }) {
  const paths = {
    tag: (
      <>
        <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
        <path d="M7.5 7.5h.01" strokeWidth="3" />
      </>
    ),
    cash: (
      <>
        <rect x="2.5" y="6" width="19" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6 9.5v5M18 9.5v5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    ticket: (
      <>
        <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2z" />
        <path d="M9 10h6M9 14h4" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </>
    ),
    store: (
      <>
        <path d="M4 10v10h16V10" />
        <path d="M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0" />
        <path d="M10 20v-5h4v5" />
      </>
    ),
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
