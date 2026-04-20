/**
 * GDU TechStore – cart.js
 * Cart page: read localStorage, render, update qty, delete, totals
 */

'use strict';

import { getCart, saveCart, formatPrice, updateCartBadge, showToast } from './main.js';

const SHIPPING_FEE = 0; // Free shipping
const TAX_RATE = 0.1;   // 10% VAT

// ============================================
// CALCULATE TOTALS
// ============================================

function calcTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + SHIPPING_FEE + tax;
  return { subtotal, shipping: SHIPPING_FEE, tax, total };
}

// ============================================
// UPDATE SUMMARY PANEL
// ============================================

function updateSummary(cart) {
  const { subtotal, shipping, tax, total } = calcTotals(cart);

  const elSubtotal = document.getElementById('summary-subtotal');
  const elShipping = document.getElementById('summary-shipping');
  const elTax = document.getElementById('summary-tax');
  const elTotal = document.getElementById('summary-total');
  const elCount = document.getElementById('cart-item-count');

  if (elSubtotal) elSubtotal.textContent = formatPrice(subtotal);
  if (elShipping) elShipping.textContent = shipping === 0 ? 'Miễn phí' : formatPrice(shipping);
  if (elTax) elTax.textContent = formatPrice(tax);
  if (elTotal) elTotal.textContent = formatPrice(total);
  if (elCount) {
    const count = cart.reduce((s, i) => s + i.quantity, 0);
    elCount.textContent = `(${count} sản phẩm)`;
  }
}

// ============================================
// RENDER SINGLE CART ITEM
// ============================================

function renderCartItem(item) {
  const article = document.createElement('article');
  article.className = 'cart-item';
  article.setAttribute('data-id', item.id);
  article.setAttribute('aria-label', item.name);

  article.innerHTML = `
    <img
      class="cart-item-img"
      src="${item.image}"
      alt="${item.name}"
      loading="lazy"
      onerror="this.src='https://placehold.co/90x90/1a1a35/7c3aed?text=IMG'"
    />
    <div class="cart-item-info">
      <div class="cart-item-category">
        ${item.category === 'laptop' ? '💻 Laptop' : '📱 Điện thoại'}
      </div>
      <h3 class="cart-item-name">${item.name}</h3>
      <div class="cart-item-price-unit">Đơn giá: ${formatPrice(item.price)}</div>
    </div>
    <div class="cart-item-controls">
      <div class="quantity-control">
        <button class="qty-btn qty-minus" data-id="${item.id}" aria-label="Giảm số lượng">−</button>
        <span class="qty-display" id="qty-${item.id}">${item.quantity}</span>
        <button class="qty-btn qty-plus" data-id="${item.id}" aria-label="Tăng số lượng">+</button>
      </div>
      <div class="cart-item-subtotal">
        <div class="subtotal-label">Thành tiền</div>
        <div class="subtotal-value" id="subtotal-${item.id}">
          ${formatPrice(item.price * item.quantity)}
        </div>
      </div>
      <button class="cart-item-delete" data-id="${item.id}" aria-label="Xóa sản phẩm" title="Xóa">🗑</button>
    </div>
  `;

  return article;
}

// ============================================
// RENDER ALL CART ITEMS
// ============================================

function renderCart() {
  const container = document.getElementById('cart-items');
  const emptyState = document.getElementById('cart-empty');
  const cartContent = document.getElementById('cart-content');
  const clearBtn = document.getElementById('btn-clear-cart');

  const cart = getCart();

  if (!container) return;

  if (cart.length === 0) {
    if (emptyState) emptyState.style.display = 'flex';
    if (cartContent) cartContent.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    updateSummary([]);
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (cartContent) cartContent.style.display = 'grid';
  if (clearBtn) clearBtn.style.display = '';

  container.innerHTML = '';
  cart.forEach(item => {
    const el = renderCartItem(item);
    container.appendChild(el);
  });

  updateSummary(cart);
  attachCartEvents();
}

// ============================================
// ATTACH EVENTS (QTY +/-, DELETE)
// ============================================

function attachCartEvents() {
  // Quantity minus
  document.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      changeQuantity(id, -1);
    });
  });

  // Quantity plus
  document.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      changeQuantity(id, 1);
    });
  });

  // Delete
  document.querySelectorAll('.cart-item-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      deleteItem(id);
    });
  });
}

// ============================================
// CHANGE QUANTITY
// ============================================

function changeQuantity(productId, delta) {
  const cart = getCart();
  const index = cart.findIndex(i => i.id === productId);
  if (index < 0) return;

  cart[index].quantity += delta;

  if (cart[index].quantity <= 0) {
    deleteItem(productId);
    return;
  }

  saveCart(cart);
  updateCartBadge();

  // Update DOM without full re-render for performance
  const qtyEl = document.getElementById(`qty-${productId}`);
  const subtotalEl = document.getElementById(`subtotal-${productId}`);
  if (qtyEl) qtyEl.textContent = cart[index].quantity;
  if (subtotalEl) subtotalEl.textContent = formatPrice(cart[index].price * cart[index].quantity);

  updateSummary(cart);
}

// ============================================
// DELETE ITEM
// ============================================

function deleteItem(productId) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  cart = cart.filter(i => i.id !== productId);
  saveCart(cart);
  updateCartBadge();

  if (item) showToast(`🗑 Đã xóa "${item.name}" khỏi giỏ hàng`, 'error');

  // Remove from DOM with animation
  const el = document.querySelector(`.cart-item[data-id="${productId}"]`);
  if (el) {
    el.style.transition = 'all 0.3s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateX(100%)';
    setTimeout(() => {
      el.remove();
      if (cart.length === 0) renderCart();
      else updateSummary(cart);
    }, 300);
  }
}

// ============================================
// CLEAR CART
// ============================================

function initClearCart() {
  const btn = document.getElementById('btn-clear-cart');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (!confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) return;
    saveCart([]);
    updateCartBadge();
    showToast('🗑 Đã xóa toàn bộ giỏ hàng', 'error');
    renderCart();
  });
}

// ============================================
// CHECKOUT MODAL
// ============================================

function generateOrderId() {
  return 'GDU-' + Date.now().toString(36).toUpperCase().slice(-6);
}

function initCheckout() {
  const btnCheckout = document.getElementById('btn-checkout');
  const modal       = document.getElementById('checkout-modal');
  if (!btnCheckout || !modal) return;

  function showScreen(screenId) {
    ['co-screen-auth', 'co-screen-payment', 'co-screen-success'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = id === screenId ? 'block' : 'none';
    });
  }

  function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }

  // Open modal
  btnCheckout.addEventListener('click', () => {
    const cart = getCart();
    if (cart.length === 0) { showToast('Giỏ hàng trống!', 'error'); return; }

    const user = JSON.parse(localStorage.getItem('gdu_user') || 'null');
    if (user && user.email) {
      goToPayment(user.name || 'Khách', cart);
    } else {
      showScreen('co-screen-auth');
    }
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  });

  // Close
  document.getElementById('co-close')?.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  document.getElementById('co-close-success')?.addEventListener('click', closeModal);

  // Guest
  document.getElementById('co-as-guest')?.addEventListener('click', () => {
    goToPayment('Khách', getCart());
  });

  // Back
  document.getElementById('co-back-to-auth')?.addEventListener('click', () => {
    showScreen('co-screen-auth');
  });

  function goToPayment(userName, cart) {
    const { subtotal, tax, total } = calcTotals(cart);
    const hello = document.getElementById('co-user-hello');
    if (hello) hello.textContent = userName === 'Khách'
      ? 'Bạn đang mua với tư cách Khách. Vui lòng chọn thanh toán.'
      : `Xin chào ${userName}! Vui lòng chọn phương thức thanh toán.`;

    const elSub = document.getElementById('co-subtotal');
    const elTax = document.getElementById('co-tax');
    const elTot = document.getElementById('co-total');
    if (elSub) elSub.textContent = formatPrice(subtotal);
    if (elTax) elTax.textContent = formatPrice(tax);
    if (elTot) elTot.textContent = formatPrice(total);

    const orderId = generateOrderId();
    const noteEl = document.getElementById('co-transfer-note');
    if (noteEl) noteEl.textContent = orderId;
    document.getElementById('co-confirm-payment')?.setAttribute('data-order-id', orderId);

    showScreen('co-screen-payment');
    updatePaymentUI('cash');
  }

  function updatePaymentUI(method) {
    document.getElementById('pay-cash-card')?.classList.toggle('selected', method === 'cash');
    document.getElementById('pay-transfer-card')?.classList.toggle('selected', method === 'transfer');
    const bankInfo = document.getElementById('co-bank-info');
    if (bankInfo) bankInfo.style.display = method === 'transfer' ? 'block' : 'none';
  }

  document.getElementById('pay-cash-card')?.addEventListener('click', () => {
    document.getElementById('pay-cash').checked = true;
    updatePaymentUI('cash');
  });
  document.getElementById('pay-transfer-card')?.addEventListener('click', () => {
    document.getElementById('pay-transfer').checked = true;
    updatePaymentUI('transfer');
  });

  document.getElementById('co-confirm-payment')?.addEventListener('click', e => {
    const method   = document.querySelector('input[name="payment"]:checked')?.value || 'cash';
    const orderId  = e.currentTarget.getAttribute('data-order-id') || generateOrderId();
    const cart     = getCart();
    const { total } = calcTotals(cart);
    const user     = JSON.parse(localStorage.getItem('gdu_user') || 'null');
    const label    = method === 'cash' ? 'Tiền mặt khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng';

    const detailsEl = document.getElementById('co-success-details');
    if (detailsEl) {
      detailsEl.innerHTML = `
        <div class="co-success-detail-row"><span>Mã đơn hàng</span><strong>${orderId}</strong></div>
        <div class="co-success-detail-row"><span>Tổng thanh toán</span><strong>${formatPrice(total)}</strong></div>
        <div class="co-success-detail-row"><span>Phương thức</span><strong>${label}</strong></div>
        <div class="co-success-detail-row"><span>Khách hàng</span><strong>${user?.name || 'Khách vãng lai'}</strong></div>
        ${method === 'transfer' ? `<div class="co-success-detail-row"><span>Nội dung CK</span><strong style="color:#06b6d4">${orderId}</strong></div>` : ''}
      `;
    }

    const msgEl = document.getElementById('co-success-msg');
    if (msgEl) msgEl.textContent = method === 'cash'
      ? 'Shipper sẽ liên hệ trong 2–24h. Vui lòng chuẩn bị tiền mặt!'
      : 'Vui lòng chuyển khoản theo thông tin. Đơn xử lý sau khi xác nhận thanh toán.';

    saveCart([]);
    updateCartBadge();
    setTimeout(renderCart, 300);
    showToast(`🎉 Đặt hàng thành công! Mã đơn: ${orderId}`, 'success', 6000);
    showScreen('co-screen-success');
  });
}

// ============================================
// PROMO CODE (DEMO)
// ============================================

function initPromoCode() {
  const btn = document.getElementById('btn-apply-promo');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const input = document.getElementById('promo-input');
    const code = input?.value.trim().toUpperCase();
    if (code === 'GDU10') {
      showToast('🎉 Mã giảm giá GDU10 áp dụng thành công! Giảm 10%', 'success');
    } else {
      showToast('❌ Mã giảm giá không hợp lệ', 'error');
    }
  });
}

// ============================================
// INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  initClearCart();
  initCheckout();
  initPromoCode();
});
