// src/products.js
export async function loadProducts() {
  // fetch local JSON (works with Parcel)
  const res = await fetch('./src/data/products.json');
  if (!res.ok) throw new Error('Failed loading products');
  const data = await res.json();
  return data.products;
}

// returns unique categories from product list
export function getCategories(products) {
  const set = new Set(products.map(p => p.category));
  return Array.from(set);
}
