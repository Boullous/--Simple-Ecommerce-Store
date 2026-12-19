import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { orderService } from '../services/orderService';

export const CartContext = createContext(null);

const CART_STORAGE_KEY = 'shopnow_cart_items';

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || Number(product.stock) <= 0) {
      return { ok: false, reason: 'Produit en rupture de stock.' };
    }

    const qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);
    let clamped = false;

    setItems((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      const maxStock = Number(product.stock);

      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + qtyToAdd);
        if (nextQty < existing.quantity + qtyToAdd) {
          clamped = true;
        }
        return prev.map((item) =>
          item.product_id === product.id
            ? {
                ...item,
                name: product.name,
                price: Number(product.price),
                stock: maxStock,
                image: product.image,
                quantity: nextQty,
              }
            : item
        );
      }

      const initialQty = Math.min(maxStock, qtyToAdd);
      if (initialQty < qtyToAdd) {
        clamped = true;
      }

      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: Number(product.price),
          stock: maxStock,
          image: product.image,
          quantity: initialQty,
        },
      ];
    });

    return { ok: true, clamped };
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const parsed = parseInt(quantity, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.product_id !== productId) return item;
        const maxStock = Number(item.stock) || parsed;
        return {
          ...item,
          quantity: Math.min(maxStock, parsed),
        };
      })
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const syncCartWithServer = useCallback(async () => {
    if (items.length === 0) {
      return { items: [], notices: [], subtotal: 0, shipping_fee: 0, total: 0 };
    }

    const payload = items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
    }));

    const result = await orderService.validateCart(payload);

    // Check if any price changed compared to local state
    const priceChanged = result.items.some((serverItem) => {
      const local = items.find((l) => l.product_id === serverItem.product_id);
      return local && Number(local.price) !== Number(serverItem.price);
    });

    const notices = [...(result.notices || [])];
    if (priceChanged) {
      notices.push('Les tarifs de certains articles ont été actualisés selon le catalogue.');
    }

    setItems(
      result.items.map((s) => ({
        product_id: s.product_id,
        name: s.name,
        price: Number(s.price),
        stock: Number(s.stock),
        image: s.image,
        quantity: Number(s.quantity),
      }))
    );

    return {
      ...result,
      notices,
    };
  }, [items]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0) * 100
      ) / 100,
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        syncCartWithServer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
