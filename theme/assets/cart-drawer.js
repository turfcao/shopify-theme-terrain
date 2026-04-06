/**
 * UTV Theme — Cart Drawer
 *
 * Slide-out cart panel using native <dialog>.
 * Opens on add-to-cart and header cart icon click.
 */

import { fetchConfig, formatMoney, onAnimationEnd } from '@theme/utilities';
import { ThemeEvents, CartUpdateEvent } from '@theme/events';
import { trapFocus, removeTrapFocus } from '@theme/focus';

let dialog = null;

function el(id) { return document.getElementById(id); }
function getDialog() { return dialog || (dialog = el('CartDrawer')); }

export function open() {
  const d = getDialog();
  if (!d) return;
  render();
  d.showModal();
  document.body.style.overflow = 'hidden';
  trapFocus(d);
}

export function close() {
  const d = getDialog();
  if (!d || !d.open) return;

  d.classList.add('is-closing');
  const panel = d.querySelector('.cart-drawer__panel');

  function finish() {
    d.classList.remove('is-closing');
    d.close();
    document.body.style.overflow = '';
    removeTrapFocus();
  }

  if (panel) {
    panel.addEventListener('animationend', finish, { once: true });
    // Fallback: if animation doesn't fire within 400ms, force close
    setTimeout(finish, 400);
  } else {
    finish();
  }
}

export function render() {
  fetch(Theme.routes.cart_url + '.js', fetchConfig())
    .then((r) => r.json())
    .then(paint)
    .catch(() => {});
}

function paint(cart) {
  const body = el('CartDrawerBody');
  const footer = el('CartDrawerFooter');
  const sub = el('CartDrawerSubtotal');
  if (!body) return;

  if (cart.item_count === 0) {
    body.innerHTML = `<div class="cart-drawer__empty">
      <p>${Theme.translations.your_cart_is_empty}</p>
      <a href="/collections/all" class="button button--solid" data-cart-drawer-close>${Theme.translations.continue_shopping}</a>
    </div>`;
    if (footer) footer.style.display = 'none';
    return;
  }

  body.innerHTML = '<ul class="cart-drawer__items">' + cart.items.map(itemHTML).join('') + '</ul>';
  if (footer) { footer.style.display = ''; }
  if (sub) { sub.textContent = formatMoney(cart.total_price); }
  bindActions(body);
}

function itemHTML(item) {
  const img = item.featured_image
    ? `<img src="${item.featured_image.url.replace(/(\.\w+)$/, '_120x$1')}" alt="${item.featured_image.alt || item.product_title}" width="60" height="60" loading="lazy">`
    : '';
  const variant = item.variant_title && item.variant_title !== 'Default Title'
    ? `<small class="cart-drawer__item-variant">${item.variant_title}</small>` : '';

  return `<li class="cart-drawer__item">
    <div class="cart-drawer__item-image">${img}</div>
    <div class="cart-drawer__item-info">
      <a href="${item.url}" class="cart-drawer__item-title">${item.product_title}</a>
      ${variant}
      <div class="cart-drawer__item-bottom">
        <div class="cart-drawer__qty">
          <button type="button" class="cart-drawer__qty-btn" data-key="${item.key}" data-delta="-1">−</button>
          <span class="cart-drawer__qty-value">${item.quantity}</span>
          <button type="button" class="cart-drawer__qty-btn" data-key="${item.key}" data-delta="1">+</button>
        </div>
        <span class="cart-drawer__item-price">${formatMoney(item.final_line_price)}</span>
      </div>
    </div>
    <button type="button" class="cart-drawer__item-remove" data-remove="${item.key}">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  </li>`;
}

function bindActions(container) {
  container.querySelectorAll('.cart-drawer__qty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qty = btn.parentElement.querySelector('.cart-drawer__qty-value');
      changeItem(btn.dataset.key, Math.max(0, +qty.textContent + +btn.dataset.delta));
    });
  });
  container.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => changeItem(btn.dataset.remove, 0));
  });
}

function changeItem(key, quantity) {
  fetch(Theme.routes.cart_change_url + '.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ id: key, quantity }),
  })
    .then((r) => r.json())
    .then((cart) => {
      document.dispatchEvent(new CartUpdateEvent({ cart }));
      updateBadge(cart.item_count);
      if (cart.item_count === 0) close();
      render();
    })
    .catch(() => {});
}

function updateBadge(count) {
  document.querySelectorAll('.header__cart-count').forEach((el) => {
    el.textContent = count;
    el.style.display = count > 0 ? '' : 'none';
  });
}

/* Exported for product-form to call after add */
export { updateBadge };

/* Auto-init: event delegation so dynamically rendered close buttons work */
export function init() {
  const d = getDialog();
  if (!d) return;

  // Event delegation on the dialog — catches all [data-cart-drawer-close] clicks,
  // including elements injected by render()
  d.addEventListener('click', (e) => {
    if (e.target.closest('[data-cart-drawer-close]')) close();
  });

  // Native <dialog> cancel (Escape key)
  d.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  // Header cart icon → open drawer
  document.querySelectorAll('.header__cart').forEach((el) => {
    el.addEventListener('click', (e) => { e.preventDefault(); open(); });
  });
}
