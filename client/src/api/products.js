
import { apiRequest, getStoredUser } from './client';

// ==============================
// KATALOG PRODUK
// ==============================

export function getProducts(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value);
    }
  });

  const query = params.toString();

  return apiRequest(
    `/api/products${query ? `?${query}` : ''}`
  );
}

export function getProduct(id) {
  return apiRequest(`/api/products/${id}`);
}

export function getRecommended() {
  return apiRequest('/api/products/recommended');
}

export function getCategories() {
  return apiRequest('/api/products/categories');
}

// ==============================
// IDENTITAS MERCHANT
// ==============================

export function getMerchantId() {
  const user = getStoredUser();

  if (!user || user.role !== 'merchant') {
    return null;
  }

  return Number(user.id);
}

// ==============================
// DASHBOARD MERCHANT
// ==============================

export function getMerchantDashboard() {
  return apiRequest('/api/merchant/dashboard');
}

// ==============================
// KELOLA PRODUK MERCHANT
// ==============================

export function getMerchantProducts() {
  return apiRequest('/api/merchant/products');
}

export function createMerchantProduct(product) {
  return apiRequest('/api/merchant/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(product),
  });
}

export function updateMerchantProduct(productId, product) {
  return apiRequest(`/api/merchant/products/${productId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(product),
  });
}

export function deleteMerchantProduct(productId) {
  return apiRequest(`/api/merchant/products/${productId}`, {
    method: 'DELETE',
  });
}

// ==============================
// UPLOAD FOTO PRODUK
// ==============================

export function uploadMerchantPhoto(file) {
  return apiRequest('/api/merchant/photo', {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });
}
