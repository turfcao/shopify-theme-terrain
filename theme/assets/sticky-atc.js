/**
 * UTV Theme — Sticky Add-to-Cart Bar
 *
 * Shows a fixed bottom bar when the main ATC button scrolls out of view.
 * Uses IntersectionObserver for performant scroll detection.
 */

const INIT_FLAG = 'data-satc-init';

export function init() {
  document.querySelectorAll('[data-sticky-atc]').forEach(initBar);
}

function initBar(bar) {
  if (bar.hasAttribute(INIT_FLAG)) return;
  bar.setAttribute(INIT_FLAG, '1');

  const sectionEl = bar.closest('section, .shopify-section');
  if (!sectionEl) return;

  const target = sectionEl.querySelector('[data-atc-button]');
  if (!target) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      bar.classList.toggle('is-visible', !entry.isIntersecting);
    },
    { threshold: 0 }
  );

  observer.observe(target);

  // Sync variant selection from main form to sticky bar
  const mainSelect = sectionEl.querySelector('.pdp__variant-select');
  const stickySelect = bar.querySelector('[data-sticky-variant]');
  if (mainSelect && stickySelect) {
    mainSelect.addEventListener('change', () => {
      stickySelect.value = mainSelect.value;
    });
    stickySelect.addEventListener('change', () => {
      mainSelect.value = stickySelect.value;
      mainSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  // Sticky bar ATC clicks the main form's submit button
  const stickyBtn = bar.querySelector('[data-sticky-submit]');
  const mainForm = sectionEl.querySelector('form[action*="/cart/add"]');
  if (stickyBtn && mainForm) {
    stickyBtn.addEventListener('click', () => {
      mainForm.requestSubmit();
    });
  }
}
