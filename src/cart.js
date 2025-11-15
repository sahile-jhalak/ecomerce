// src/cart.js
const STORAGE_KEY = 'shoply_cart_v1';

export function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { items: [] };
  } catch {
    return { items: [] };
  }
}

export function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function addToCart(cart, product, qty = 1) {
  const found = cart.items.find(i => i.id === product.id);
  if (found) found.qty += qty;
  else cart.items.push({ id: product.id, title: product.title, price: product.price, qty });
  saveCart(cart);
}

export function removeFromCart(cart, productId) {
  cart.items = cart.items.filter(i => i.id !== productId);
  saveCart(cart);
}

export function changeQty(cart, productId, qty) {
  const it = cart.items.find(i => i.id === productId);
  if (!it) return;
  it.qty = Math.max(1, qty);
  saveCart(cart);
}

export function cartCount(cart) {
  return cart.items.reduce((s, i) => s + i.qty, 0);
}

export function cartSubtotal(cart) {
  return cart.items.reduce((s, i) => s + i.qty * i.price, 0);
}
