/**
 * GDU TechStore – contact.js
 * Contact form: JS validation (email, phone, required fields), submit handling
 */

'use strict';

import { showToast } from './main.js';

// ============================================
// VALIDATION RULES
// ============================================

const RULES = {
  fullname: {
    required: true,
    minLength: 2,
    errorMessages: {
      required: 'Họ tên không được để trống',
      minLength: 'Họ tên phải có ít nhất 2 ký tự'
    }
  },
  email: {
    required: true,
    pattern: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
    errorMessages: {
      required: 'Email không được để trống',
      pattern: 'Email không đúng định dạng (vd: user@example.com)'
    }
  },
  phone: {
    required: true,
    pattern: /^(0[3|5|7|8|9])+([0-9]{8})$/,
    errorMessages: {
      required: 'Số điện thoại không được để trống',
      pattern: 'Số điện thoại không hợp lệ (vd: 0912345678)'
    }
  },
  message: {
    required: true,
    minLength: 10,
    errorMessages: {
      required: 'Nội dung không được để trống',
      minLength: 'Nội dung phải có ít nhất 10 ký tự'
    }
  }
};

// ============================================
// VALIDATE A SINGLE FIELD
// ============================================

/**
 * @param {string} fieldName
 * @param {string} value
 * @returns {string|null} error message or null if valid
 */
function validateField(fieldName, value) {
  const rule = RULES[fieldName];
  if (!rule) return null;

  const trimmed = value.trim();

  if (rule.required && trimmed === '') {
    return rule.errorMessages.required;
  }

  if (rule.minLength && trimmed.length < rule.minLength) {
    return rule.errorMessages.minLength;
  }

  if (rule.pattern && !rule.pattern.test(trimmed)) {
    return rule.errorMessages.pattern;
  }

  return null;
}

// ============================================
// SHOW / CLEAR FIELD ERROR
// ============================================

function setFieldState(input, errorEl, errorMsg) {
  if (errorMsg) {
    input.classList.remove('is-valid');
    input.classList.add('is-invalid');
    if (errorEl) {
      errorEl.textContent = `⚠ ${errorMsg}`;
      errorEl.classList.add('show');
    }
  } else {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    if (errorEl) {
      errorEl.classList.remove('show');
    }
  }
}

function clearFieldState(input, errorEl) {
  input.classList.remove('is-valid', 'is-invalid');
  if (errorEl) errorEl.classList.remove('show');
}

// ============================================
// INIT REAL-TIME VALIDATION (BLUR + INPUT)
// ============================================

function initFieldValidation() {
  const fields = ['fullname', 'email', 'phone', 'message'];

  fields.forEach(name => {
    const input = document.getElementById(`field-${name}`);
    const errorEl = document.getElementById(`error-${name}`);
    if (!input) return;

    // Validate on blur
    input.addEventListener('blur', () => {
      const error = validateField(name, input.value);
      setFieldState(input, errorEl, error);
    });

    // Clear error on input (re-validate only if already touched)
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        const error = validateField(name, input.value);
        setFieldState(input, errorEl, error);
      }
      if (input.classList.contains('is-valid')) {
        // Keep valid state clean
        const error = validateField(name, input.value);
        if (error) setFieldState(input, errorEl, error);
      }
    });
  });
}

// ============================================
// VALIDATE ENTIRE FORM
// ============================================

function validateForm() {
  const fields = ['fullname', 'email', 'phone', 'message'];
  let isValid = true;

  fields.forEach(name => {
    const input = document.getElementById(`field-${name}`);
    const errorEl = document.getElementById(`error-${name}`);
    if (!input) return;

    const error = validateField(name, input.value);
    setFieldState(input, errorEl, error);

    if (error) isValid = false;
  });

  return isValid;
}

// ============================================
// SUBMIT HANDLER
// ============================================

function handleSubmit(e) {
  e.preventDefault();

  const submitBtn = document.getElementById('btn-contact-submit');
  const form = document.getElementById('contact-form');

  if (!validateForm()) {
    showToast('❌ Vui lòng kiểm tra lại thông tin', 'error');
    // Scroll to first error
    const firstError = form.querySelector('.is-invalid');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Simulate async submission
  if (submitBtn) {
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
  }

  setTimeout(() => {
    if (submitBtn) {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }

    showToast('🎉 Tin nhắn đã được gửi! Chúng tôi sẽ liên hệ bạn sớm.', 'success', 5000);

    // Reset form
    form.reset();
    ['fullname', 'email', 'phone', 'message'].forEach(name => {
      const input = document.getElementById(`field-${name}`);
      const errorEl = document.getElementById(`error-${name}`);
      if (input) clearFieldState(input, errorEl);
    });
  }, 1500);
}

// ============================================
// INIT
// ============================================

function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  initFieldValidation();
  form.addEventListener('submit', handleSubmit);
}

document.addEventListener('DOMContentLoaded', initContactPage);
