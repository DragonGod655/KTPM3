/**
 * GDU TechStore – products.js
 * Products page: fetch all, filter, search, grid/list toggle
 */

'use strict';

import { formatPrice, addToCart } from './main.js';

const API_URL = './data/products.json';

let allProducts = [];
let filteredProducts = [];

// ============================================
// FETCH
// ============================================

async function fetchProducts() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
  return await response.json();
}

// ============================================
// STARS
// ============================================

function renderStars(rating) {
  return '★'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '½' : '');
}

// ============================================
// RENDER PRODUCT CARD
// ============================================

function renderProductCard(product) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.setAttribute('data-id', product.id);
  article.setAttribute('aria-label', product.name);

  article.innerHTML = `
    <div class="product-image">
      <img
        src="${product.image}"
        alt="${product.name}"
        loading="lazy"
        onerror="this.src='https://placehold.co/400x300/1a1a35/7c3aed?text=No+Image'"
      />
      <div class="product-overlay"><span style="color:#fff;font-size:2rem">🔍</span></div>
      <div class="product-badges">
        <span class="badge badge-${product.category}">
          ${product.category === 'laptop' ? '💻 Laptop' : '📱 Phone'}
        </span>
      </div>
    </div>
    <div class="product-info">
      <span class="product-category" style="color:${product.category === 'laptop' ? 'var(--color-accent-2)' : 'var(--color-accent)'}">
        ${product.category === 'laptop' ? '💻 Laptop' : '📱 Điện thoại'}
      </span>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-rating">
        <span class="stars" aria-label="${product.rating} sao">${renderStars(product.rating)}</span>
        <span class="rating-count">(${product.sold} đã bán)</span>
      </div>
      <div class="product-footer">
        <div class="product-price">
          <div class="price-current">${formatPrice(product.price)}</div>
        </div>
        <button
          class="btn-add-cart"
          id="add-cart-${product.id}"
          data-id="${product.id}"
          aria-label="Thêm vào giỏ"
        >
          🛒 Thêm
        </button>
      </div>
    </div>
  `;

  article.addEventListener('click', (e) => {
    if (!e.target.closest('.btn-add-cart')) {
      window.location.href = `detail.html?id=${product.id}`;
    }
  });

  article.querySelector('.btn-add-cart').addEventListener('click', (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  });

  return article;
}

// ============================================
// RENDER GRID
// ============================================

function renderGrid(products) {
  const grid = document.getElementById('products-grid');
  const countEl = document.getElementById('results-count');

  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">🔍</div>
        <h3>Không tìm thấy sản phẩm</h3>
        <p>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
      </div>
    `;
    if (countEl) countEl.innerHTML = `<strong>0</strong> sản phẩm`;
    return;
  }

  grid.innerHTML = '';
  products.forEach(p => grid.appendChild(renderProductCard(p)));
  if (countEl) countEl.innerHTML = `<strong>${products.length}</strong> sản phẩm`;
}

// ============================================
// FILTER & SEARCH
// ============================================

function applyFilters() {
  const searchVal = document.getElementById('search-input')?.value.trim().toLowerCase() || '';
  const laptopChecked = document.getElementById('filter-laptop')?.checked;
  const phoneChecked = document.getElementById('filter-phone')?.checked;
  const maxPrice = parseInt(document.getElementById('price-range')?.value || '70000000');

  filteredProducts = allProducts.filter(product => {
    // Search
    const matchSearch = !searchVal || product.name.toLowerCase().includes(searchVal);

    // Category: if neither checked, show all; otherwise filter
    let matchCategory = true;
    if (laptopChecked || phoneChecked) {
      matchCategory =
        (laptopChecked && product.category === 'laptop') ||
        (phoneChecked && product.category === 'phone');
    }

    // Price
    const matchPrice = product.price <= maxPrice;

    return matchSearch && matchCategory && matchPrice;
  });

  renderGrid(filteredProducts);
}

// ============================================
// PRICE RANGE
// ============================================

function initPriceRange() {
  const slider = document.getElementById('price-range');
  const display = document.getElementById('price-range-display');
  if (!slider || !display) return;

  slider.addEventListener('input', () => {
    display.textContent = formatPrice(parseInt(slider.value));
  });
}

// ============================================
// GRID / LIST TOGGLE
// ============================================

function initViewToggle() {
  const grid = document.getElementById('products-grid');
  const btnGrid = document.getElementById('view-grid');
  const btnList = document.getElementById('view-list');
  if (!grid || !btnGrid || !btnList) return;

  btnGrid.addEventListener('click', () => {
    grid.classList.remove('list-view');
    btnGrid.classList.add('active');
    btnList.classList.remove('active');
    localStorage.setItem('gdu_view', 'grid');
  });

  btnList.addEventListener('click', () => {
    grid.classList.add('list-view');
    btnList.classList.add('active');
    btnGrid.classList.remove('active');
    localStorage.setItem('gdu_view', 'list');
  });

  // Restore from localStorage
  const savedView = localStorage.getItem('gdu_view');
  if (savedView === 'list') {
    grid.classList.add('list-view');
    btnList.classList.add('active');
    btnGrid.classList.remove('active');
  }
}

// ============================================
// FILTER SIDEBAR TOGGLE (MOBILE)
// ============================================

function initFilterToggle() {
  const btn = document.getElementById('filter-toggle-btn');
  const sidebar = document.getElementById('filter-sidebar');
  if (!btn || !sidebar) return;

  btn.addEventListener('click', () => {
    sidebar.classList.toggle('sidebar-open');
    btn.textContent = sidebar.classList.contains('sidebar-open')
      ? '✕ Đóng bộ lọc'
      : '⚙ Bộ lọc';
  });
}

// ============================================
// URL SEARCH PARAM (from header search)
// ============================================

function applyURLSearch() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.value = q;
    }
  }
}

// ============================================
// RESET FILTER
// ============================================

function initResetFilter() {
  const btn = document.getElementById('btn-reset-filter');
  if (!btn) return;

  btn.addEventListener('click', () => {
    document.getElementById('filter-laptop').checked = false;
    document.getElementById('filter-phone').checked = false;
    document.getElementById('price-range').value = 70000000;
    document.getElementById('price-range-display').textContent = formatPrice(70000000);
    document.getElementById('search-input').value = '';
    filteredProducts = [...allProducts];
    renderGrid(filteredProducts);
  });
}

// ============================================
// SKELETON
// ============================================

function renderSkeletons(count = 8) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const sk = document.createElement('div');
    sk.innerHTML = `
      <div class="skeleton" style="height:200px;border-radius:12px 12px 0 0"></div>
      <div style="padding:1.25rem">
        <div class="skeleton" style="height:12px;width:40%;margin-bottom:0.5rem"></div>
        <div class="skeleton" style="height:16px;width:80%;margin-bottom:0.5rem"></div>
        <div class="skeleton" style="height:12px;width:60%;margin-bottom:1rem"></div>
        <div class="skeleton" style="height:22px;width:50%"></div>
      </div>
    `;
    sk.style.cssText = 'background:#1a1a35;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.08)';
    grid.appendChild(sk);
  }
}

// ============================================
// INIT
// ============================================

async function initProductsPage() {
  renderSkeletons(8);
  initViewToggle();
  initPriceRange();
  initFilterToggle();

  try {
    allProducts = await fetchProducts();
    filteredProducts = [...allProducts];

    applyURLSearch();
    renderGrid(filteredProducts);
    initResetFilter();

    // Real-time search
    document.getElementById('search-input')?.addEventListener('input', applyFilters);

    // Checkbox filters
    document.getElementById('filter-laptop')?.addEventListener('change', applyFilters);
    document.getElementById('filter-phone')?.addEventListener('change', applyFilters);

    // Price range on apply
    document.getElementById('btn-apply-filter')?.addEventListener('click', applyFilters);

    // Price slider display update
    document.getElementById('price-range')?.addEventListener('input', (e) => {
      const display = document.getElementById('price-range-display');
      if (display) display.textContent = formatPrice(parseInt(e.target.value));
      applyFilters();
    });

  } catch (err) {
    console.error('Failed to load products:', err);
    const grid = document.getElementById('products-grid');
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-icon">😕</div>
          <h3>Không thể tải sản phẩm</h3>
          <p>Vui lòng thử lại.</p>
          <button class="btn-primary" onclick="location.reload()">Thử lại</button>
        </div>
      `;
    }
  }
}

document.addEventListener('DOMContentLoaded', initProductsPage);
