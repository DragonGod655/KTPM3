/**
 * GDU TechStore — register.js (v2)
 * Works with the premium register.html redesign
 */

'use strict';

import { showToast } from './main.js';

// ─── VALIDATION RULES ───────────────────────────────────────────
const RULES = {
  fullname: {
    required: true, minLength: 2,
    messages: { required: 'Vui lòng nhập họ tên', minLength: 'Họ tên phải ít nhất 2 ký tự' }
  },
  phone: {
    required: true, pattern: /^(0[3|5|7|8|9])[0-9]{8}$/,
    messages: { required: 'Vui lòng nhập số điện thoại', pattern: 'Số điện thoại không hợp lệ (vd: 0912345678)' }
  },
  email: {
    required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    messages: { required: 'Vui lòng nhập email', pattern: 'Email không đúng định dạng' }
  },
  password: {
    required: true, minLength: 8,
    messages: { required: 'Vui lòng nhập mật khẩu', minLength: 'Mật khẩu phải ít nhất 8 ký tự' }
  },
  confirm: {
    required: true,
    messages: { required: 'Vui lòng xác nhận mật khẩu', match: 'Mật khẩu xác nhận không khớp' }
  },
  terms: {
    messages: { required: 'Vui lòng đồng ý với điều khoản' }
  }
};

// ─── VALIDATE FIELD ──────────────────────────────────────────────
function validateField(name, value) {
  const rule = RULES[name];
  if (!rule) return null;
  if (name === 'terms') return !value ? rule.messages.required : null;

  const v = (typeof value === 'string') ? value.trim() : value;
  if (rule.required && !v) return rule.messages.required;
  if (rule.minLength && v.length < rule.minLength) return rule.messages.minLength;
  if (rule.pattern && !rule.pattern.test(v)) return rule.messages.pattern;
  if (name === 'confirm') {
    const pwd = document.getElementById('reg-password')?.value || '';
    if (v !== pwd) return rule.messages.match;
  }
  return null;
}

// ─── SET FIELD UI STATE ──────────────────────────────────────────
function setState(inputEl, errEl, errorMsg) {
  if (errorMsg) {
    inputEl.classList.remove('is-valid');
    inputEl.classList.add('is-invalid');
    if (errEl) { errEl.innerHTML = `⚠ ${errorMsg}`; errEl.classList.add('show'); }
  } else {
    inputEl.classList.remove('is-invalid');
    inputEl.classList.add('is-valid');
    if (errEl) errEl.classList.remove('show');
  }
}

// ─── PASSWORD STRENGTH ───────────────────────────────────────────
const STRENGTH_CONFIG = [
  { min: 0,  max: 0,  level: 0, label: 'Nhập mật khẩu',   color: '#64748b', dots: 0 },
  { min: 1,  max: 1,  level: 1, label: '😟 Rất yếu',      color: '#ef4444', dots: 1 },
  { min: 2,  max: 2,  level: 2, label: '😕 Yếu',          color: '#f97316', dots: 2 },
  { min: 3,  max: 3,  level: 3, label: '😐 Trung bình',   color: '#eab308', dots: 3 },
  { min: 4,  max: 4,  level: 4, label: '😊 Mạnh',         color: '#3b82f6', dots: 4 },
  { min: 5,  max: 5,  level: 5, label: '💪 Rất mạnh!',    color: '#10b981', dots: 5 },
];

function getScore(pwd) {
  let s = 0;
  if (pwd.length >= 8)  s++;
  if (pwd.length >= 12) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  return s;
}

function updateStrength(pwd) {
  const wrap  = document.getElementById('strength-wrap');
  const fill  = document.getElementById('ring-fill');
  const label = document.getElementById('pwd-strength-label');
  const dots  = document.querySelectorAll('.strength-dot');
  if (!wrap || !fill) return;

  if (!pwd) {
    wrap.classList.remove('visible');
    return;
  }

  wrap.classList.add('visible');
  const score  = getScore(pwd);
  const cfg    = STRENGTH_CONFIG[score] || STRENGTH_CONFIG[5];
  const offset = 88 - (88 * (score / 5));

  fill.style.strokeDashoffset = offset;
  fill.style.stroke = cfg.color;
  label.textContent = cfg.label;
  label.style.color = cfg.color;

  dots.forEach((d, i) => {
    d.style.background = i < cfg.dots ? cfg.color : 'rgba(255,255,255,0.08)';
  });
}

// ─── PASSWORD TOGGLE ─────────────────────────────────────────────
function initPwToggle(btnId, inputId) {
  const btn   = document.getElementById(btnId);
  const input = document.getElementById(inputId);
  if (!btn || !input) return;
  btn.addEventListener('click', () => {
    const isHidden = input.type === 'password';
    input.type     = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? '🙈' : '👁';
    btn.setAttribute('aria-label', isHidden ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
}

// ─── LIVE FIELD VALIDATION ───────────────────────────────────────
const FIELDS = [
  { id: 'reg-fullname', name: 'fullname', errId: 'err-fullname' },
  { id: 'reg-phone',    name: 'phone',    errId: 'err-phone' },
  { id: 'reg-email',    name: 'email',    errId: 'err-email' },
  { id: 'reg-password', name: 'password', errId: 'err-password' },
  { id: 'reg-confirm',  name: 'confirm',  errId: 'err-confirm' },
];

function initLiveValidation() {
  FIELDS.forEach(({ id, name, errId }) => {
    const input = document.getElementById(id);
    const errEl = document.getElementById(errId);
    if (!input) return;

    if (name === 'password') {
      input.addEventListener('input', () => {
        updateStrength(input.value);
        if (input.classList.contains('is-invalid') || input.classList.contains('is-valid')) {
          setState(input, errEl, validateField(name, input.value));
        }
      });
    }

    input.addEventListener('blur', () => {
      const err = validateField(name, input.value);
      setState(input, errEl, err);
    });

    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        setState(input, errEl, validateField(name, input.value));
      }
    });
  });

  // Terms
  document.getElementById('reg-terms')?.addEventListener('change', (e) => {
    const errEl = document.getElementById('err-terms');
    if (!errEl) return;
    if (!e.target.checked) {
      errEl.innerHTML = `⚠ ${RULES.terms.messages.required}`;
      errEl.classList.add('show');
    } else {
      errEl.classList.remove('show');
    }
  });
}

// ─── FULL FORM VALIDATE ──────────────────────────────────────────
function validateAll() {
  let ok = true;
  FIELDS.forEach(({ id, name, errId }) => {
    const input = document.getElementById(id);
    const errEl = document.getElementById(errId);
    if (!input) return;
    const err = validateField(name, input.value);
    setState(input, errEl, err);
    if (err) ok = false;
  });
  const terms  = document.getElementById('reg-terms');
  const tErr   = document.getElementById('err-terms');
  if (terms && !terms.checked) {
    tErr.innerHTML = `⚠ ${RULES.terms.messages.required}`;
    tErr.classList.add('show');
    ok = false;
  }
  return ok;
}

// ─── SHOW SUCCESS STATE ──────────────────────────────────────────
function showSuccess(name) {
  const formWrap = document.getElementById('form-wrap');
  const overlay  = document.getElementById('success-overlay');
  const nameEl   = document.getElementById('success-name');

  if (nameEl) nameEl.textContent = `Chào mừng ${name}! 🎉`;

  if (formWrap) {
    formWrap.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    formWrap.style.opacity    = '0';
    formWrap.style.transform  = 'translateY(-20px)';
    setTimeout(() => {
      formWrap.style.display = 'none';
      if (overlay) overlay.classList.add('show');
    }, 400);
  }

  // restart redirect fill animation
  const fill = document.getElementById('redirect-fill');
  if (fill) {
    fill.style.animation = 'none';
    void fill.offsetWidth;
    fill.style.animation = 'fillBar 2s linear forwards';
  }

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 2300);
}

// ─── SUBMIT HANDLER ──────────────────────────────────────────────
function handleSubmit(e) {
  e.preventDefault();

  if (!validateAll()) {
    showToast('⚠ Vui lòng kiểm tra lại thông tin', 'error');
    const firstErr = document.querySelector('.fl-input.is-invalid');
    firstErr?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    firstErr?.focus();
    return;
  }

  const btn    = document.getElementById('btn-register');
  const label  = document.getElementById('btn-label');

  if (btn) { btn.disabled = true; btn.classList.add('loading'); }

  const fullname = document.getElementById('reg-fullname')?.value.trim();
  const email    = document.getElementById('reg-email')?.value.trim();
  const phone    = document.getElementById('reg-phone')?.value.trim();

  // Simulate API call
  setTimeout(() => {
    // Check duplicate (demo)
    const existing = JSON.parse(localStorage.getItem('gdu_user') || '{}');
    if (existing.email && existing.email === email) {
      if (btn) { btn.disabled = false; btn.classList.remove('loading'); }
      showToast('❌ Email này đã được đăng ký trước đó', 'error');
      const emailInput = document.getElementById('reg-email');
      const emailErr   = document.getElementById('err-email');
      if (emailInput) setState(emailInput, emailErr, 'Email này đã tồn tại');
      return;
    }

    // Save user
    const user = { name: fullname, email, phone, registeredAt: new Date().toISOString() };
    localStorage.setItem('gdu_user', JSON.stringify(user));

    showToast(`🎉 Chào mừng ${fullname}! Đăng ký thành công.`, 'success', 4000);
    showSuccess(fullname);
  }, 1800);
}

// ─── INIT ────────────────────────────────────────────────────────
function init() {
  initPwToggle('toggle-password', 'reg-password');
  initPwToggle('toggle-confirm', 'reg-confirm');
  initLiveValidation();

  document.getElementById('register-form')?.addEventListener('submit', handleSubmit);

  // Social buttons
  document.getElementById('btn-google')?.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('🔗 Tính năng Google Login sẽ sớm ra mắt!', 'success');
  });
  document.getElementById('btn-facebook')?.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('🔗 Tính năng Facebook Login sẽ sớm ra mắt!', 'success');
  });
}

document.addEventListener('DOMContentLoaded', init);
