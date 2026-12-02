
import { apiRequest, getStoredUser } from './client';

const CART_KEY = 'rebite_cart';
const SERVICE_FEE = 1000;

// ==============================
// PENGGUNA
// ==============================

export function getCurrentUser() {
  const user = getStoredUser();

  if (!user?.id) return null;

  return {
    id: Number(user.id),
    name: user.name || '',
    role: user.role || '',
  };
}

// Setiap akun memiliki keranjang sendiri.
// Pengguna yang belum login menggunakan keranjang guest.
function getCartKey() {
  const user = getCurrentUser();

  return user?.id
    ? `${CART_KEY}_${user.id}`
    : `${CART_KEY}_guest`;
}

// ==============================
// DETAIL PRODUK
// ==============================

export const getProduct = (id) =>
  apiRequest(`/api/products/${id}`);

// ==============================
// KERANJANG
// ==============================

export function readCart() {
  try {
    const value = JSON.parse(
      localStorage.getItem(getCartKey()) || '[]'
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function writeCart(items) {
  localStorage.setItem(
    getCartKey(),
    JSON.stringify(items)
  );

  window.dispatchEvent(new Event('rebite-cart-change'));
}

export function addToCart(product, quantity = 1) {
  const stock = Number(product.stock) || 0;

  // Produk tidak bisa ditambahkan jika stok habis.
  if (stock <= 0) return false;

  const cart = readCart();

  const existing = cart.find(
    (item) => Number(item.id) === Number(product.id)
  );

  const requestedQuantity = Math.max(
    1,
    Math.floor(Number(quantity) || 1)
  );

  const next = existing
    ? cart.map((item) =>
        Number(item.id) === Number(product.id)
          ? {
              ...item,
              product,
              quantity: Math.min(
                Number(item.quantity) + requestedQuantity,
                stock
              ),
            }
          : item
      )
    : [
        ...cart,
        {
          id: product.id,
          quantity: Math.min(requestedQuantity, stock),
          product,
        },
      ];

  writeCart(next);
  return true;
}

export function updateCartQuantity(productId, quantity) {
  const next = readCart().map((item) => {
    if (Number(item.id) !== Number(productId)) {
      return item;
    }

    const stock = Number(item.product?.stock ?? 99);

    if (stock <= 0) {
      return item;
    }

    return {
      ...item,
      quantity: Math.max(
        1,
        Math.min(
          Math.floor(Number(quantity) || 1),
          stock
        )
      ),
    };
  });

  writeCart(next);
}

export function removeFromCart(productId) {
  writeCart(
    readCart().filter(
      (item) => Number(item.id) !== Number(productId)
    )
  );
}

export function removePurchasedFromCart(items) {
  const purchasedIds = new Set(
    items.map((item) => Number(item.id))
  );

  writeCart(
    readCart().filter(
      (item) => !purchasedIds.has(Number(item.id))
    )
  );
}

export function clearCart() {
  writeCart([]);
}

// ==============================
// PERHITUNGAN KERANJANG
// ==============================

export function calculateCart(cart) {
  const subtotal = cart.reduce(
    (sum, item) =>
      sum +
      Number(item.product?.discount_price || 0) *
        Number(item.quantity || 0),
    0
  );

  const serviceFee = cart.length ? SERVICE_FEE : 0;

  return {
    subtotal,
    serviceFee,
    total: subtotal + serviceFee,
    itemTypes: cart.length,
    totalQuantity: cart.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    ),
  };
}

// ==============================
// CHECKOUT
// ==============================

export function createOrder(items) {
  return apiRequest('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      items: items.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      })),
    }),
  });
}

// ==============================
// RIWAYAT PESANAN KONSUMEN
// ==============================

export function getConsumerOrders() {
  return apiRequest('/api/orders/consumer/me');
}

// ==============================
// PESANAN MERCHANT
// ==============================

export function getMerchantOrders() {
  return apiRequest('/api/orders/merchant/me')
}

export function getMerchantDashboardOrders() {
  return apiRequest('/api/orders/merchant');
}

// ==============================
// UPDATE STATUS PESANAN
// ==============================

export function updateOrderStatus(
  orderId,
  status,
  cancelReason = null
) {
  return apiRequest(`/api/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      status,
      cancel_reason: cancelReason,
    }),
  });
}
