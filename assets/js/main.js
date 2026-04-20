/**
 * GDU TechStore – main.js
 * Shared logic: cart badge, hamburger menu, sticky header, active nav
 */

'use strict';

// ============================================
// CART UTILITIES
// ============================================

/**
 * Get cart items from localStorage
 * @returns {Array} Cart items array
 */
export function getCart() {
  return JSON.parse(localStorage.getItem('gdu_cart') || '[]');
}

/**
 * Save cart items to localStorage
 * @param {Array} cart
 */
export function saveCart(cart) {
  localStorage.setItem('gdu_cart', JSON.stringify(cart));
}

/**
 * Get total item count in cart
 * @returns {number}
 */
export function getCartCount() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Add a product to cart
 * @param {Object} product
 * @param {number} quantity
 */
export function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existingIndex = cart.findIndex(item => item.id === product.id);

  if (existingIndex >= 0) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      quantity
    });
  }

  saveCart(cart);
  updateCartBadge();
  showToast(`✅ Đã thêm "${product.name}" vào giỏ hàng!`, 'success');
}

// ============================================
// CART BADGE
// ============================================

/**
 * Update the cart badge count in the header
 */
export function updateCartBadge() {
  const count = getCartCount();
  const badges = document.querySelectorAll('.cart-count');
  badges.forEach(badge => {
    badge.textContent = count;
    badge.classList.remove('bump');
    // Trigger reflow for animation restart
    void badge.offsetWidth;
    badge.classList.add('bump');
  });
}

// ============================================
// FORMAT PRICE (VNĐ)
// ============================================

/**
 * Format number as Vietnamese Dong currency
 * @param {number} price
 * @returns {string}
 */
export function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price);
}

// ============================================
// TOAST NOTIFICATION
// ============================================

/**
 * Show a toast notification
 * @param {string} message
 * @param {'success'|'error'} type
 * @param {number} duration - ms
 */
export function showToast(message, type = 'success', duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : '❌'}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

// ============================================
// STICKY HEADER
// ============================================

function initStickyHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });
}

// ============================================
// HAMBURGER MENU
// ============================================

function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  if (!hamburger || !nav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    nav.classList.toggle('nav-open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close nav when clicking a link
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      nav.classList.remove('nav-open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !nav.contains(e.target)) {
      hamburger.classList.remove('open');
      nav.classList.remove('nav-open');
      document.body.style.overflow = '';
    }
  });
}

// ============================================
// ACTIVE NAV LINK
// ============================================

function initActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ============================================
// HEADER SEARCH (redirect to products page)
// ============================================

function initHeaderSearch() {
  const searchInput = document.querySelector('.search-bar-input');
  if (!searchInput) return;

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = `products.html?q=${encodeURIComponent(searchInput.value.trim())}`;
    }
  });
}

// ============================================
// INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initStickyHeader();
  initHamburger();
  initActiveNav();
  initHeaderSearch();
});
