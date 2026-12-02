
import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom'
import { apiRequest, getAuthToken } from '../api/client.js'
import { rupiah, pickupTime } from '../utils/format.js'

export default function OrderConfirmation() {
    const { id } = useParams()
    const location = useLocation()
    const navigate = useNavigate()

    const [order, setOrder] = useState(location.state?.order || null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        async function loadOrder() {
            try {
                if (!getAuthToken()) {
                    navigate('/login', { replace: true })
                    return
                }

                setLoading(true)
                setError('')

                // Ambil detail terbaru dari backend menggunakan JWT.
                const response = await apiRequest(`/api/orders/${id}`)

                const orderData =
                    response.order ||
                    response.data?.order ||
                    response.data ||
                    response

                if (!orderData?.id) {
                    throw new Error('Data pesanan tidak valid.')
                }

                if (active) {
                    setOrder(orderData)
                }
            } catch (err) {
                if (!active) return

                // Jika token kedaluwarsa atau tidak valid.
                if (!getAuthToken()) {
                    navigate('/login', { replace: true })
                    return
                }

                // Pertahankan data checkout jika detail gagal dimuat.
                if (!order) {
                    setError(err.message || 'Pesanan tidak ditemukan.')
                }
            } finally {
                if (active) {
                    setLoading(false)
                }
            }
        }

        loadOrder()

        return () => {
            active = false
        }
    }, [id, navigate])

    if (loading && !order) {
        return (
            <main className="mx-auto max-w-2xl px-4 py-16 text-center text-coffee">
                Memuat pesanan...
            </main>
        )
    }

    if (error && !order) {
        return (
            <main className="mx-auto max-w-2xl px-4 py-16 text-center">
                <p className="text-urgent" role="alert">{error}</p>

                <Link
                    to="/my-orders"
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-mocha px-6 font-bold text-cream hover:bg-mocha-dark"
                >
                    Lihat Pesanan Saya
                </Link>
            </main>
        )
    }

    if (!order) return null

    return (
        <main className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
            <section className="rounded-3xl bg-white p-6 text-center shadow-sm sm:p-10">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e8f2e5] text-3xl text-[#315b32]">
                    ✓
                </div>

                <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-coffee">
                    ReBite · Pesanan berhasil
                </p>

                <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                    Terima kasih!
                </h1>

                <p className="mt-2 text-coffee">
                    Pesananmu sudah diteruskan ke merchant.
                </p>

                <div className="mt-7 rounded-2xl bg-latte p-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-coffee">
                        Kode pesanan
                    </p>

                    <p className="mt-1 font-display text-3xl font-extrabold tracking-wider">
                        {order.order_code}
                    </p>

                    <p className="mt-2 text-xs text-coffee">
                        Tunjukkan kode ini saat mengambil pesanan.
                    </p>
                </div>

                <div className="mt-6 space-y-3 text-left">
                    <div className="flex justify-between gap-3">
                        <span className="text-coffee">Merchant</span>
                        <strong className="text-right">
                            {order.merchant_name || 'Merchant'}
                        </strong>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="text-coffee">Pickup sebelum</span>
                        <strong>
                            {pickupTime(order.pickup_deadline)}
                        </strong>
                    </div>

                    <div className="flex justify-between gap-3">
                        <span className="text-coffee">Status</span>
                        <strong>
                            {order.status || 'Pesanan Baru'}
                        </strong>
                    </div>

                    <div className="flex justify-between gap-3 border-t border-dashed border-latte pt-3 text-lg">
                        <strong>Total bayar</strong>
                        <strong className="text-caramel-dark">
                            {rupiah(order.total)}
                        </strong>
                    </div>
                </div>

                <div className="mt-6 rounded-xl bg-[#fff8ed] p-4 text-left text-sm leading-relaxed text-coffee">
                    Pembayaran dilakukan langsung saat pickup di merchant.
                    Pastikan mengambil pesanan sebelum batas waktu yang tertera.
                </div>

                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link
                        to="/my-orders"
                        className="inline-flex min-h-12 items-center justify-center rounded-full border border-mocha px-7 font-bold text-mocha hover:bg-latte"
                    >
                        Pesanan Saya
                    </Link>

                    <Link
                        to="/explore"
                        className="inline-flex min-h-12 items-center justify-center rounded-full bg-mocha px-7 font-bold text-cream hover:bg-mocha-dark"
                    >
                        Cari makanan lainnya
                    </Link>
                </div>
            </section>
        </main>
    )
}
