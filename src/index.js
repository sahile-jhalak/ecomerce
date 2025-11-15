// src/index.js
import { loadProducts, getCategories } from './products.js';
import * as cartAPI from './cart.js';
import * as ui from './ui.js';

let PRODUCTS = [];
let FILTERED = [];
let CART = cartAPI.loadCart();

const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const priceMin = document.getElementById('priceMin');
const priceMax = document.getElementById('priceMax');
const applyPrice = document.getElementById('applyPrice');
const cartTrigger = document.getElementById('cartTrigger');
const closeCart = document.getElementById('closeCart');
const checkoutBtn = document.getElementById('checkoutBtn');

async function init() {
  try {
    PRODUCTS = await loadProducts();
    FILTERED = PRODUCTS.slice();
    const cats = getCategories(PRODUCTS);
    ui.renderCategories(cats, (category) => {
      applyFilters({ category });
    });

    // initial render
    ui.renderProducts(FILTERED, handleAddToCart);
    ui.updateCartUI(CART, handleRemoveFromCart, handleQtyChange);

    // wire events
    searchInput.addEventListener('input', debounce(() => applyFilters({ q: searchInput.value }), 300));
    sortSelect.addEventListener('change', () => applyFilters({ sort: sortSelect.value }));
    applyPrice.addEventListener('click', () => applyFilters({ min: Number(priceMin.value || 0), max: Number(priceMax.value || Infinity) }));

    cartTrigger.addEventListener('click', () => {
      ui.openCart();
    });
    closeCart.addEventListener('click', () => ui.closeCart());
    checkoutBtn.addEventListener('click', handleCheckout);

  } catch (err) {
    ui.showToast('Failed to load products');
    console.error(err);
  }
}

function handleAddToCart(product) {
  cartAPI.addToCart(CART, product, 1);
  ui.updateCartUI(CART, handleRemoveFromCart, handleQtyChange);
  ui.showToast('Added to cart');
}

function handleRemoveFromCart(productId) {
  cartAPI.removeFromCart(CART, productId);
  ui.updateCartUI(CART, handleRemoveFromCart, handleQtyChange);
  ui.showToast('Removed from cart');
}

function handleQtyChange(productId, qty) {
  cartAPI.changeQty(CART, productId, qty);
  ui.updateCartUI(CART, handleRemoveFromCart, handleQtyChange);
}

// checkout: simple simulated flow
function handleCheckout() {
  if (!CART.items.length) { ui.showToast('Cart is empty'); return; }
  // simulate checkout
  ui.showToast('Checkout successful — Thank you!');
  // clear cart
  CART.items = [];
  cartAPI.saveCart(CART);
  ui.updateCartUI(CART, handleRemoveFromCart, handleQtyChange);
}

// filter pipeline
function applyFilters({ q, category, sort, min, max } = {}) {
  let res = PRODUCTS.slice();

  if (q !== undefined && q !== null) {
    const ql = (q || '').trim().toLowerCase();
    if (ql) res = res.filter(p => p.title.toLowerCase().includes(ql) || p.description.toLowerCase().includes(ql));
  }
  if (category) res = res.filter(p => p.category === category);
  if (min !== undefined || max !== undefined) {
    const mn = min === undefined ? 0 : min;
    const mx = max === undefined ? Infinity : max;
    res = res.filter(p => p.price >= mn && p.price <= mx);
  }
  if (sort) {
    if (sort === 'price-asc') res.sort((a,b) => a.price - b.price);
    else if (sort === 'price-desc') res.sort((a,b) => b.price - a.price);
    // featured -> default ordering
  }

  FILTERED = res;
  ui.renderProducts(FILTERED, handleAddToCart);
}

// debounce helper
function debounce(fn, wait = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

init();
