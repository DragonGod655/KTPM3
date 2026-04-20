/**
 * GDU TechStore – home.js
 * Homepage: fetch products, render latest 8, hero card animation
 */

'use strict';

import { formatPrice, addToCart, updateCartBadge, showToast } from './main.js';

const API_URL = './data/products.json';

// ============================================
// FETCH PRODUCTS
// ============================================

async function fetchProducts() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return await response.json();
}

// ============================================
// RENDER STARS
// ============================================

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let stars = '';
  for (let i = 0; i < full; i++) stars += '★';
  if (half) stars += '½';
  return stars;
}

// ============================================
// RENDER PRODUCT CARD
// ============================================

function renderProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.setAttribute('data-id', product.id);
  card.setAttribute('aria-label', product.name);

  card.innerHTML = `
    <div class="product-image">
      <img
        src="${product.image}"
        alt="${product.name}"
        loading="lazy"
        onerror="this.src='https://placehold.co/400x300/1a1a35/7c3aed?text=No+Image'"
      />
      <div class="product-overlay">
        <span style="color:#fff;font-size:2rem">🔍</span>
      </div>
      <div class="product-badges">
        <span class="badge badge-${product.category}">
          ${product.category === 'laptop' ? '💻 Laptop' : '📱 Phone'}
        </span>
      </div>
      <button class="product-wishlist" aria-label="Yêu thích" title="Yêu thích">♡</button>
    </div>
    <div class="product-info">
      <span class="product-category ${product.category === 'laptop' ? 'badge-laptop' : 'badge-phone'}" style="font-size:0.7rem">
        ${product.category === 'laptop' ? '💻 Laptop' : '📱 Điện thoại'}
      </span>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-rating">
        <span class="stars" aria-label="Đánh giá ${product.rating} sao">${renderStars(product.rating)}</span>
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
          aria-label="Thêm ${product.name} vào giỏ hàng"
        >
          <span class="btn-icon">🛒</span> Thêm
        </button>
      </div>
    </div>
  `;

  // Click card → detail page
  card.addEventListener('click', (e) => {
    if (!e.target.closest('.btn-add-cart') && !e.target.closest('.product-wishlist')) {
      window.location.href = `detail.html?id=${product.id}`;
    }
  });

  // Add to cart button
  card.querySelector('.btn-add-cart').addEventListener('click', (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  });

  // Wishlist toggle
  card.querySelector('.product-wishlist').addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    const isFaved = btn.textContent === '♥';
    btn.textContent = isFaved ? '♡' : '♥';
    btn.style.color = isFaved ? '' : '#ef4444';
  });

  return card;
}

// ============================================
// RENDER SKELETON LOADERS
// ============================================

function renderSkeletons(container, count = 8) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement('div');
    skeleton.innerHTML = `
      <div class="skeleton" style="height:200px;margin-bottom:1rem;border-radius:12px 12px 0 0"></div>
      <div style="padding:1.25rem">
        <div class="skeleton" style="height:14px;margin-bottom:0.5rem;width:40%"></div>
        <div class="skeleton" style="height:18px;margin-bottom:0.5rem;width:80%"></div>
        <div class="skeleton" style="height:14px;margin-bottom:1rem;width:60%"></div>
        <div class="skeleton" style="height:24px;width:50%"></div>
      </div>
    `;
    skeleton.style.background = '#1a1a35';
    skeleton.style.borderRadius = '16px';
    skeleton.style.overflow = 'hidden';
    skeleton.style.border = '1px solid rgba(255,255,255,0.08)';
    container.appendChild(skeleton);
  }
}

// ============================================
// ANIMATE HERO CARD
// ============================================

function animateHeroCard(products) {
  const heroImg = document.getElementById('hero-product-img');
  const heroTitle = document.getElementById('hero-product-title');
  const heroPrice = document.getElementById('hero-product-price');
  if (!heroImg || !products.length) return;

  const featured = products[0];
  heroImg.src = featured.image;
  heroImg.alt = featured.name;
  if (heroTitle) heroTitle.textContent = featured.name;
  if (heroPrice) heroPrice.textContent = formatPrice(featured.price);
}

// ============================================
// MAIN INIT
// ============================================

async function initHomePage() {
  const grid = document.getElementById('products-grid-home');
  if (!grid) return;

  renderSkeletons(grid, 8);

  try {
    const products = await fetchProducts();

    // Sort by sold (newest = most popular), take 8
    const latest = [...products]
      .sort((a, b) => b.id - a.id)
      .slice(0, 8);

    grid.innerHTML = '';
    latest.forEach(product => {
      grid.appendChild(renderProductCard(product));
    });

    animateHeroCard(products);

  } catch (error) {
    console.error('Failed to fetch products:', error);
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">😕</div>
        <h3>Không thể tải sản phẩm</h3>
        <p>Vui lòng thử lại sau.</p>
        <button class="btn-primary" onclick="window.location.reload()">Thử lại</button>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', initHomePage);
