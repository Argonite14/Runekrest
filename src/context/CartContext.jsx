import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS } from '../lib/config';
import { readStorage, writeStorage } from '../lib/storage';
import {
  computeTotals,
  getShippingMethod,
  isValidShippingMethod,
  normalizeDiscount,
} from '../lib/totals';
import { validateDiscountCode } from '../lib/services/discounts';
import { getVariant } from '../data/products';
import { formatMoney } from '../lib/format';

const CartContext = createContext(null);

const MAX_QTY_PER_LINE = 10;

function sanitizeCart(stored) {
  const rawItems = Array.isArray(stored?.items) ? stored.items : [];
  const items = rawItems
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.key === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.variantId === 'string' &&
        Number.isFinite(item.unitPrice) &&
        Number.isFinite(item.quantity) &&
        item.quantity > 0,
    )
    .map((item) => {
      const maxQuantity = Number.isFinite(item.maxQuantity) && item.maxQuantity > 0
        ? Math.min(MAX_QTY_PER_LINE, Math.floor(item.maxQuantity))
        : MAX_QTY_PER_LINE;
      return {
        key: item.key,
        productId: item.productId,
        slug: typeof item.slug === 'string' ? item.slug : '',
        title: typeof item.title === 'string' ? item.title : 'Artifact',
        variantId: item.variantId,
        variantLabel: typeof item.variantLabel === 'string' ? item.variantLabel : '',
        optionName: typeof item.optionName === 'string' ? item.optionName : '',
        unitPrice: item.unitPrice,
        image: typeof item.image === 'string' ? item.image : '',
        quantity: Math.min(maxQuantity, Math.max(1, Math.floor(item.quantity))),
        maxQuantity,
      };
    });

  return {
    items,
    discount: normalizeDiscount(stored?.discount),
    shippingMethodId:
      typeof stored?.shippingMethodId === 'string' && isValidShippingMethod(stored.shippingMethodId)
        ? stored.shippingMethodId
        : 'standard',
  };
}

function loadStoredCart() {
  return sanitizeCart(readStorage(STORAGE_KEYS.cart, null));
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadStoredCart);
  const [isCartOpen, setCartOpen] = useState(false);
  const cartRef = useRef(cart);

  useEffect(() => {
    cartRef.current = cart;
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const addItem = useCallback((product, { variantId, quantity = 1, openDrawer = true } = {}) => {
    if (!product) return { ok: false, message: 'Artifact unavailable.' };
    const variant = getVariant(product, variantId);
    if (!variant) return { ok: false, message: 'Select a valid configuration first.' };
    if (variant.stock <= 0) return { ok: false, message: 'This configuration is out of stock.' };

    const key = `${product.id}:${variant.id}`;
    const requested = Math.max(1, Math.floor(Number(quantity) || 1));
    const maxQuantity = Math.min(MAX_QTY_PER_LINE, Math.max(1, Math.floor(variant.stock)));
    const existing = cartRef.current.items.find((item) => item.key === key);
    const currentQuantity = existing?.quantity || 0;
    const nextQuantity = Math.min(maxQuantity, currentQuantity + requested);

    if (nextQuantity === currentQuantity) {
      return { ok: false, message: `Only ${variant.stock} remaining in the vault.` };
    }

    const line = existing
      ? { ...existing, quantity: nextQuantity, unitPrice: variant.price, maxQuantity }
      : {
          key,
          productId: product.id,
          slug: product.slug || '',
          title: product.title,
          variantId: variant.id,
          variantLabel: variant.label || '',
          optionName: product.optionName || '',
          unitPrice: variant.price,
          image: product.images?.[0] || '',
          quantity: nextQuantity,
          maxQuantity,
        };

    setCart((prev) => {
      const exists = prev.items.some((item) => item.key === key);
      const items = exists
        ? prev.items.map((item) => (item.key === key ? { ...item, ...line } : item))
        : [...prev.items, line];
      return { ...prev, items };
    });

    if (openDrawer) setCartOpen(true);
    const capped = currentQuantity + requested > maxQuantity;
    return {
      ok: true,
      capped,
      message: capped
        ? `Quantity capped at ${maxQuantity} per order.`
        : `${product.title} secured in your manifest.`,
    };
  }, []);

  const removeItem = useCallback((key) => {
    setCart((prev) => ({ ...prev, items: prev.items.filter((item) => item.key !== key) }));
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    setCart((prev) => {
      const line = prev.items.find((item) => item.key === key);
      if (!line) return prev;
      const maxQuantity = Math.min(MAX_QTY_PER_LINE, Math.max(1, line.maxQuantity || MAX_QTY_PER_LINE));
      const next = Math.min(maxQuantity, Math.max(1, Math.floor(Number(quantity) || 1)));
      if (next === line.quantity) return prev;
      return {
        ...prev,
        items: prev.items.map((item) => (item.key === key ? { ...item, quantity: next } : item)),
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart((prev) => ({ items: [], discount: null, shippingMethodId: prev.shippingMethodId }));
  }, []);

  const setShippingMethod = useCallback((methodId) => {
    if (!isValidShippingMethod(methodId)) return;
    setCart((prev) => ({ ...prev, shippingMethodId: methodId }));
  }, []);

  const applyDiscount = useCallback(async (code) => {
    const discount = await validateDiscountCode(code);
    const currentSubtotal = cartRef.current.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    if (discount.minSubtotal && currentSubtotal < discount.minSubtotal) {
      const missing = formatMoney(discount.minSubtotal - currentSubtotal);
      throw new Error(`Add ${missing} more to your manifest to unlock this code.`);
    }
    setCart((prev) => ({ ...prev, discount }));
    return discount;
  }, []);

  const removeDiscount = useCallback(() => {
    setCart((prev) => ({ ...prev, discount: null }));
  }, []);

  const itemCount = useMemo(() => cart.items.reduce((sum, item) => sum + item.quantity, 0), [cart.items]);
  const subtotal = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart.items],
  );
  const totals = useMemo(
    () =>
      computeTotals({
        subtotal,
        discount: cart.discount,
        shippingMethodId: cart.shippingMethodId,
      }),
    [subtotal, cart.discount, cart.shippingMethodId],
  );
  const shippingMethod = useMemo(() => getShippingMethod(cart.shippingMethodId), [cart.shippingMethodId]);
  const discountActive = cart.discount && totals.discountAmount > 0 ? cart.discount : null;

  const value = useMemo(
    () => ({
      items: cart.items,
      discount: cart.discount,
      discountActive,
      shippingMethodId: cart.shippingMethodId,
      shippingMethod,
      itemCount,
      subtotal,
      totals,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      setShippingMethod,
      applyDiscount,
      removeDiscount,
    }),
    [
      cart.items,
      cart.discount,
      discountActive,
      cart.shippingMethodId,
      shippingMethod,
      itemCount,
      subtotal,
      totals,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      setShippingMethod,
      applyDiscount,
      removeDiscount,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider.');
  return context;
}
