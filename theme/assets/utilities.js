/**
 * UTV Theme — Core Utilities
 */

export function onDocumentReady(fn) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn, { once: true });
  } else {
    fn();
  }
}

export function debounce(fn, wait = 300) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

export function fetchConfig(type = 'json') {
  const headers = { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' };
  if (type === 'json') headers['Content-Type'] = 'application/json';
  return { method: 'GET', headers };
}

export function formatMoney(cents, currency) {
  const code = currency || window.Shopify?.currency?.active || 'USD';
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: code,
  }).format(cents / 100);
}

export function onAnimationEnd(el, fn) {
  if (!el) return fn?.();
  const handler = () => { el.removeEventListener('animationend', handler); fn?.(); };
  el.addEventListener('animationend', handler, { once: true });
}
