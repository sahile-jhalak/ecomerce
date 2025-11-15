// src/ui.js
import { addToCart, removeFromCart, changeQty, cartCount, cartSubtotal, saveCart } from './cart.js';

const catalogEl = document.getElementById('catalog');
const categoriesEl = document.getElementById('categories');
const cartCountEl = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartItemsEl = document.getElementById('cartItems');
const subtotalEl = document.getElementById('subtotal');
const toast = document.getElementById('toast');

export function renderCategories(categories, onSelect) {
  categoriesEl.innerHTML = '';
  const allBtn = createCategoryBtn('All', true);
  allBtn.addEventListener('click', () => onSelect(null));
  categoriesEl.appendChild(allBtn);
  categories.forEach(cat => {
    const btn = createCategoryBtn(cat);
    btn.addEventListener('click', () => onSelect(cat));
    categoriesEl.appendChild(btn);
  });
}

function createCategoryBtn(name, active = false) {
  const b = document.createElement('button');
  b.className = 'category-btn' + (active ? ' active' : '');
  b.textContent = name;
  return b;
}

export function renderProducts(products, onAdd) {
  catalogEl.innerHTML = '';
  if (!products.length) {
    catalogEl.innerHTML = `<div class="empty">No products found.</div>`;
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'grid';
  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="thumb">
        <img loading="lazy" src="${p.image}" alt="${p.title}" />
      </div>
      <div class="info">
        <h4 class="title">${p.title}</h4>
        <div class="meta">${p.category}</div>
        <div class="price">₹${p.price.toFixed(2)}</div>
      </div>
      <div class="actions">
        <button class="btn add">Add to cart</button>
      </div>
    `;
    card.querySelector('.add').addEventListener('click', () => onAdd(p));
    grid.appendChild(card);
  });

  catalogEl.appendChild(grid);
}

export function updateCartUI(cart, onRemove, onQtyChange) {
  cartCountEl.textContent = cartCount(cart);
  cartItemsEl.innerHTML = '';
  if (!cart.items.length) {
    cartItemsEl.innerHTML = '<div class="empty">Your cart is empty.</div>';
  } else {
    cart.items.forEach(it => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="c-left">
          <div class="c-title">${it.title}</div>
          <div class="c-price">₹${(it.price).toFixed(2)}</div>
        </div>
        <div class="c-right">
          <input type="number" min="1" class="qty" value="${it.qty}" aria-label="Quantity for ${it.title}" />
          <button class="btn remove">Remove</button>
        </div>
      `;
      row.querySelector('.remove').addEventListener('click', () => onRemove(it.id));
      row.querySelector('.qty').addEventListener('change', (e) => {
        const v = parseInt(e.target.value, 10) || 1;
        onQtyChange(it.id, v);
      });
      cartItemsEl.appendChild(row);
    });
  }
  subtotalEl.textContent = cartSubtotal(cart).toFixed(2);
}

let toastTimer = null;
export function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2000);
}

// Cart drawer helpers
export function openCart() {
  cartDrawer.classList.remove('hidden');
  cartDrawer.setAttribute('aria-hidden', 'false');
}
export function closeCart() {
  cartDrawer.classList.add('hidden');
  cartDrawer.setAttribute('aria-hidden', 'true');
}
