// COLDVICE — client-side cart (localStorage only, no account needed).
// Stock is always re-validated server-side at checkout — the cart never
// promises what the database cannot fulfil.

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  size: string;
  price: number;
  qty: number;
  image: string | null;
}

const KEY = 'cv_cart';

const EMPTY_CART: CartItem[] = [];
let cachedRaw: string | null = null;
let cachedCart: CartItem[] = EMPTY_CART;

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return cachedCart;
    cachedRaw = raw;
    cachedCart = raw ? (JSON.parse(raw) as CartItem[]) : EMPTY_CART;
    return cachedCart;
  } catch {
    return EMPTY_CART;
  }
}

/** Subscribe to cart changes (for useSyncExternalStore). */
export function subscribeCart(onChange: () => void): () => void {
  window.addEventListener('cv-cart-updated', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener('cv-cart-updated', onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function getServerCart(): CartItem[] {
  return EMPTY_CART;
}

function saveCart(items: CartItem[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cv-cart-updated'));
}

export function addToCart(item: CartItem): void {
  const cart = getCart();
  const existing = cart.find(
    (i) => i.productId === item.productId && i.size === item.size,
  );
  if (existing) {
    existing.qty += item.qty;
  } else {
    cart.push(item);
  }
  saveCart(cart);
}

export function removeCartItem(index: number): void {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
}

export function clearCart(): void {
  saveCart([]);
}

export function cartCount(): number {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

export function cartSubtotal(): number {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}
