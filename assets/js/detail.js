/**
 * GDU TechStore – detail.js
 * Product detail page: URLSearchParams, quantity control, add to cart
 */

'use strict';

import { formatPrice, addToCart, showToast } from './main.js';

const API_URL = './data/products.json';
let currentProduct = null;
let quantity = 1;

// ============================================
// FETCH SINGLE PRODUCT
// ============================================

async function fetchProduct(id) {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
  const products = await response.json();
  return products.find(p => p.id === parseInt(id)) || null;
}

// ============================================
// STARS
// ============================================

function renderStars(rating) {
  let stars = '';
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  for (let i = 0; i < 5; i++) {
    if (i < full) stars += '<span style="color:var(--color-accent-3)">★</span>';
    else if (i === full && half) stars += '<span style="color:var(--color-accent-3)">½</span>';
    else stars += '<span style="color:var(--color-surface-2)">★</span>';
  }
  return stars;
}

// ============================================
// RENDER DETAIL PAGE
// ============================================

function renderDetail(product) {
  // Update page title
  document.title = `${product.name} – GDU TechStore`;

  // Breadcrumb
  const breadcrumb = document.getElementById('breadcrumb-product');
  if (breadcrumb) breadcrumb.textContent = product.name;

  // Image
  const mainImg = document.getElementById('detail-main-img');
  if (mainImg) {
    mainImg.src = product.image;
    mainImg.alt = product.name;
    mainImg.onerror = () => {
      mainImg.onerror = null; // Prevent infinite loop
      mainImg.src = 'https://placehold.co/600x450/1a1a35/7c3aed?text=' + encodeURIComponent(product.name);
    };
  }

  // Category badge
  const categoryEl = document.getElementById('detail-category');
  if (categoryEl) {
    categoryEl.innerHTML = `
      <span class="badge badge-${product.category}">
        ${product.category === 'laptop' ? '💻 Laptop' : '📱 Điện thoại'}
      </span>
    `;
  }

  // Title
  const titleEl = document.getElementById('detail-title');
  if (titleEl) titleEl.textContent = product.name;

  // Rating
  const ratingEl = document.getElementById('detail-rating');
  if (ratingEl) {
    ratingEl.innerHTML = `
      <span class="stars">${renderStars(product.rating)}</span>
      <span class="rating-score">${product.rating}/5 (${product.sold} đã bán)</span>
    `;
  }

  // Price
  const priceEl = document.getElementById('detail-price');
  if (priceEl) {
    priceEl.innerHTML = `
      <div class="price-main">${formatPrice(product.price)}</div>
      <div class="price-note">✅ Miễn phí vận chuyển toàn quốc</div>
    `;
  }

  // Stock
  const stockEl = document.getElementById('detail-stock');
  if (stockEl) {
    const isLow = product.stock <= 5;
    const isOut = product.stock === 0;
    stockEl.className = `detail-stock${isLow ? ' low-stock' : ''}${isOut ? ' out-stock' : ''}`;
    stockEl.innerHTML = `
      <div class="stock-dot"></div>
      <span>${isOut ? 'Hết hàng' : isLow ? `Chỉ còn ${product.stock} sản phẩm` : `Còn hàng (${product.stock} sản phẩm)`}</span>
    `;
  }

  // Description
  const descEl = document.getElementById('detail-description');
  if (descEl) descEl.textContent = product.description;

  // Specs
  const specsEl = document.getElementById('detail-specs');
  if (specsEl && product.specs) {
    const rows = Object.entries(product.specs).map(([key, val]) => `
      <div class="spec-row">
        <div class="spec-key">${key}</div>
        <div class="spec-val">${val}</div>
      </div>
    `).join('');
    specsEl.innerHTML = rows;
  }

  // Disable add-to-cart if out of stock
  const addBtn = document.getElementById('btn-add-to-cart');
  if (addBtn && product.stock === 0) {
    addBtn.disabled = true;
    addBtn.textContent = 'Hết hàng';
  }
}

// ============================================
// QUANTITY CONTROL
// ============================================

function initQuantityControl(maxStock) {
  const qtyVal = document.getElementById('qty-val');
  const btnMinus = document.getElementById('qty-minus');
  const btnPlus = document.getElementById('qty-plus');
  if (!qtyVal || !btnMinus || !btnPlus) return;

  quantity = 1;
  qtyVal.textContent = quantity;

  btnMinus.addEventListener('click', () => {
    if (quantity > 1) {
      quantity--;
      qtyVal.textContent = quantity;
      btnMinus.disabled = quantity <= 1;
    }
  });

  btnPlus.addEventListener('click', () => {
    if (quantity < maxStock) {
      quantity++;
      qtyVal.textContent = quantity;
      btnPlus.disabled = quantity >= maxStock;
    }
  });

  btnMinus.disabled = true;
}

// ============================================
// ADD TO CART
// ============================================

function initAddToCart() {
  const btn = document.getElementById('btn-add-to-cart');
  if (!btn || !currentProduct) return;

  btn.addEventListener('click', () => {
    addToCart(currentProduct, quantity);
    // Animate button
    btn.textContent = '✅ Đã thêm!';
    btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    setTimeout(() => {
      btn.innerHTML = '🛒 Thêm vào giỏ hàng';
      btn.style.background = '';
    }, 1500);
  });
}

// ============================================
// RELATED PRODUCTS
// ============================================

async function renderRelatedProducts(product) {
  const container = document.getElementById('related-products');
  if (!container) return;

  try {
    const response = await fetch(API_URL);
    const all = await response.json();
    const related = all
      .filter(p => p.category === product.category && p.id !== product.id)
      .slice(0, 4);

    container.innerHTML = related.map(p => `
      <article class="product-card" onclick="window.location.href='detail.html?id=${p.id}'" style="cursor:pointer">
        <div class="product-image">
          <img src="${p.image}" alt="${p.name}" loading="lazy"
            onerror="this.onerror=null;this.src='https://placehold.co/400x300/1a1a35/7c3aed?text=No+Image'"/>
        </div>
        <div class="product-info">
          <h3 class="product-name">${p.name}</h3>
          <div class="product-footer">
            <div class="price-current" style="font-family:var(--font-display);background:var(--gradient-accent);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;font-weight:700">${formatPrice(p.price)}</div>
          </div>
        </div>
      </article>
    `).join('');
  } catch (e) {
    console.warn('Related products failed:', e);
  }
}

// ============================================
// LOADING / ERROR STATE
// ============================================

function showError(message) {
  const main = document.querySelector('.detail-section .container');
  if (main) {
    main.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">😕</div>
        <h3>${message}</h3>
        <p>Sản phẩm không tồn tại hoặc đã bị xóa.</p>
        <a href="products.html" class="btn-primary">← Xem tất cả sản phẩm</a>
      </div>
    `;
  }
}

// ============================================
// INIT
// ============================================

async function initDetailPage() {
  // Get product ID from URL
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    showError('Không tìm thấy ID sản phẩm');
    return;
  }

  try {
    currentProduct = await fetchProduct(id);

    if (!currentProduct) {
      showError('Sản phẩm không tồn tại');
      return;
    }

    renderDetail(currentProduct);
    initQuantityControl(currentProduct.stock);
    initAddToCart();
    renderRelatedProducts(currentProduct);

  } catch (err) {
    console.error('Detail page error:', err);
    showError('Không thể tải thông tin sản phẩm');
  }
}

document.addEventListener('DOMContentLoaded', initDetailPage);
