/**
 * UTV Theme — Quick Add Modal
 *
 * Opens a modal with the product form fetched via Section Rendering API.
 * Variant picker + ATC button, no full page navigation.
 */

import { init as initProductForm } from '@theme/product-form';

const INIT_FLAG = 'data-qa-init';
let dialog = null;
let dialogContent = null;

export function init() {
  ensureDialog();
  document.querySelectorAll('[data-quick-add]').forEach(bindTrigger);
}

function ensureDialog() {
  if (dialog) return;
  dialog = document.createElement('dialog');
  dialog.className = 'quick-add-dialog';
  dialog.innerHTML =
    '<div class="quick-add-dialog__inner">' +
      '<button type="button" class="quick-add-dialog__close" aria-label="Close">' +
        '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
      '</button>' +
      '<div class="quick-add-dialog__content" data-qa-content></div>' +
    '</div>';

  dialog.querySelector('.quick-add-dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  document.body.appendChild(dialog);
  dialogContent = dialog.querySelector('[data-qa-content]');
}

function bindTrigger(btn) {
  if (btn.hasAttribute(INIT_FLAG)) return;
  btn.setAttribute(INIT_FLAG, '1');

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = btn.dataset.quickAdd;
    if (!url) return;
    openQuickAdd(url);
  });
}

async function openQuickAdd(productUrl) {
  dialogContent.innerHTML =
    '<div class="quick-add-dialog__loading"><div class="quick-add-dialog__spinner"></div></div>';
  dialog.showModal();

  try {
    // Fetch the product page's main-product section
    const sectionUrl = productUrl + (productUrl.includes('?') ? '&' : '?') + 'section_id=quick-add-content';
    const res = await fetch(sectionUrl);
    if (!res.ok) throw new Error(res.status);
    const html = await res.text();

    dialogContent.innerHTML = html;
    initProductForm(); // Bind AJAX ATC to newly injected form
  } catch {
    dialogContent.innerHTML =
      '<p style="padding:2rem;text-align:center;color:#6b7280;">Could not load product. Please try again.</p>';
  }
}
