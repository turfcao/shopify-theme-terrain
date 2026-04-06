/**
 * UTV Theme — Cart Page
 *
 * Quantity change on the full cart page (/cart).
 */

export function init() {
  const form = document.querySelector('.main-cart form[action="/cart"]');
  if (!form) return;

  form.querySelectorAll('input[type="number"]').forEach((input) => {
    input.addEventListener('change', () => {
      fetch(Theme.routes.cart_change_url + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: input.dataset.id, quantity: +input.value }),
      })
        .then(() => window.location.reload())
        .catch(() => {});
    });
  });
}
