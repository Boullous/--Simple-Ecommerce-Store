const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function resolveImageUrl(imagePath) {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return API_BASE ? `${API_BASE}${normalized}` : normalized;
}

export function formatPrice(amount, currency = 'MAD') {
  const numeric = Number(amount) || 0;
  const formatted = new Intl.NumberFormat('fr-MA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
  return `${formatted} ${currency}`;
}

export function formatDate(dateString, includeTime = true) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  const options = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return new Intl.DateTimeFormat('fr-FR', options).format(date);
}

export const ORDER_STATUS_META = {
  pending: {
    label: 'En attente',
    variant: 'warning',
  },
  confirmed: {
    label: 'Confirmée',
    variant: 'info',
  },
  processing: {
    label: 'En préparation',
    variant: 'indigo',
  },
  shipped: {
    label: 'Expédiée',
    variant: 'purple',
  },
  delivered: {
    label: 'Livrée',
    variant: 'success',
  },
  cancelled: {
    label: 'Annulée',
    variant: 'danger',
  },
};

export const ORDER_TRANSITIONS = {
  pending: ['confirmed', 'processing', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'delivered', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function getStockMeta(stock) {
  const qty = Number(stock) || 0;
  if (qty <= 0) {
    return { label: 'Rupture de stock', variant: 'danger', inStock: false };
  }
  if (qty <= 5) {
    return { label: `Stock faible (${qty})`, variant: 'warning', inStock: true };
  }
  return { label: 'En stock', variant: 'success', inStock: true };
}
