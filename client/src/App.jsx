
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { getAuthToken, getStoredUser } from './api/client.js'

// Components
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'

// Main Pages
import Home from './pages/Home.jsx'
import Explore from './pages/Explore.jsx'
import Landing from './pages/Landing.jsx'

// Product & Order Pages
import ProductDetail from './pages/ProductDetail.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderConfirmation from './pages/OrderConfirmation.jsx'
import MyOrders from './pages/MyOrders.jsx'

// Merchant Pages
import MerchantDashboard from './pages/MerchantDashboard.jsx'
import ManageProducts from './pages/ManageProducts.jsx'
import ManageOrders from './pages/ManageOrders.jsx'

// Authentication & Account
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Profile from './pages/Profile.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Feedback from './pages/Feedback.jsx'

// Memeriksa login dan role pengguna.
function ProtectedRoute({ children, allowedRoles }) {
    const token = getAuthToken()
    const user = getStoredUser()

    if (!token || !user) {
        return <Navigate to="/login" replace />
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to={user.role === 'merchant' ? '/merchant/dashboard' : '/explore'} replace />
    }

    return children
}

// Pengunjung baru (belum login & belum pernah melihat onboarding) diarahkan ke /onboarding dulu.
function FirstVisit({ children }) {
    let seen = true

    try {
        seen = localStorage.getItem('rebite_onboarded') === '1'
    } catch {
        // Penyimpanan browser tidak tersedia, lewati onboarding.
    }

    if (!seen && !getAuthToken()) {
        return <Navigate to="/onboarding" replace />
    }

    return children
}

// Halaman khusus pengguna yang belum login.
function GuestRoute({ children }) {
    const token = getAuthToken()
    const user = getStoredUser()

    if (token && user) {
        return (
            <Navigate
                to={user.role === 'merchant' ? '/merchant/dashboard' : '/explore'}
                replace
            />
        )
    }

    return children
}

export default function App() {
    const location = useLocation()

    const isAuthPage = [
        '/login',
        '/register',
        '/onboarding',
    ].includes(location.pathname)

    return (
        <div className="flex min-h-screen flex-col">

            {!isAuthPage && <Navbar />}

            <main className="flex-1">
                <Routes>

                    {/* MAIN PAGES */}
                    <Route path="/" element={<FirstVisit><Home /></FirstVisit>} />
                    <Route path="/onboarding" element={<Onboarding />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/landing" element={<Landing />} />

                    {/* PRODUCT & ORDER PAGES */}
                    <Route path="/produk/:id" element={<ProductDetail />} />

                    <Route path="/cart" element={<Cart />} />

                    <Route
                        path="/checkout"
                        element={
                            <ProtectedRoute allowedRoles={['konsumen']}>
                                <Checkout />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/pesanan/:id"
                        element={
                            <ProtectedRoute allowedRoles={['konsumen']}>
                                <OrderConfirmation />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/my-orders"
                        element={
                            <ProtectedRoute allowedRoles={['konsumen']}>
                                <MyOrders />
                            </ProtectedRoute>
                        }
                    />

                    {/* MERCHANT PAGES */}
                    <Route
                        path="/merchant/dashboard"
                        element={
                            <ProtectedRoute allowedRoles={['merchant']}>
                                <MerchantDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/merchant/products"
                        element={
                            <ProtectedRoute allowedRoles={['merchant']}>
                                <ManageProducts />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/merchant/orders"
                        element={
                            <ProtectedRoute allowedRoles={['merchant']}>
                                <ManageOrders />
                            </ProtectedRoute>
                        }
                    />

                    {/* AUTHENTICATION */}
                    <Route
                        path="/login"
                        element={
                            <GuestRoute>
                                <Login />
                            </GuestRoute>
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <GuestRoute>
                                <Register />
                            </GuestRoute>
                        }
                    />

                    {/* PROFILE */}
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute allowedRoles={['konsumen', 'merchant']}>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/feedback"
                        element={
                            <ProtectedRoute allowedRoles={['konsumen', 'merchant']}>
                                <Feedback />
                            </ProtectedRoute>
                        }
                    />

                    {/* HALAMAN TIDAK DITEMUKAN */}
                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
            </main>

            {!isAuthPage && <Footer />}

        </div>
    )
}
