/**
 * UTV Theme — Product Form (AJAX add-to-cart)
 *
 * Intercepts product forms, posts via AJAX, dispatches events, opens cart drawer.
 */

import { fetchConfig } from '@theme/utilities';
import { CartAddEvent, CartUpdateEvent } from '@theme/events';
import { open as openDrawer, updateBadge } from '@theme/cart-drawer';

export function init() {
  document.querySelectorAll('form[action="/cart/add"]').forEach((form) => {
    if (form.dataset.ajaxBound) return;
    form.dataset.ajaxBound = '1';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      if (!btn || btn.disabled) return;

      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = btn.dataset.adding || 'Adding...';

      fetch(Theme.routes.cart_add_url, { method: 'POST', body: new FormData(form) })
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then((item) =>
          fetch(Theme.routes.cart_url + '.js', fetchConfig()).then((r) => r.json()).then((cart) => {
            updateBadge(cart.item_count);
            document.dispatchEvent(new CartAddEvent({ cart, item }));
            document.dispatchEvent(new CartUpdateEvent({ cart }));
            openDrawer();

            btn.textContent = btn.dataset.added || Theme.translations.added || 'Added!';
            setTimeout(() => { btn.textContent = originalText; btn.disabled = false; }, 1500);
          })
        )
        .catch(() => { btn.textContent = originalText; btn.disabled = false; });
    });
  });
}
