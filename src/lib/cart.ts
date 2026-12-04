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

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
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
