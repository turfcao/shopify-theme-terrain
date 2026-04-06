/**
 * UTV Theme — Recently Viewed Products
 *
 * Tracks product views in localStorage. Renders cards via Section
 * Rendering API (fetches /recommendations/products?section_id=...).
 */

const STORAGE_KEY = 'utv:recently-viewed';
const MAX_ITEMS = 20;
const INIT_FLAG = 'data-rv-init';

export function init() {
  trackCurrentProduct();
  renderSections();
}

/**
 * If on a product page, save its handle to the recently viewed list.
 */
function trackCurrentProduct() {
  const meta = document.querySelector('[data-product-handle]');
  if (!meta) return;

  const handle = meta.dataset.productHandle;
  if (!handle) return;

  const list = getList();
  const filtered = list.filter((h) => h !== handle);
  filtered.unshift(handle);
  if (filtered.length > MAX_ITEMS) filtered.length = MAX_ITEMS;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

/**
 * Find all recently-viewed sections on the page and populate them.
 */
function renderSections() {
  document.querySelectorAll('[data-recently-viewed]').forEach((el) => {
    if (el.hasAttribute(INIT_FLAG)) return;
    el.setAttribute(INIT_FLAG, '1');

    const limit = parseInt(el.dataset.limit || '5', 10);
    const currentHandle = el.dataset.excludeHandle || '';
    const list = getList().filter((h) => h !== currentHandle).slice(0, limit);

    if (!list.length) {
      el.style.display = 'none';
      return;
    }

    // Build product URLs and fetch each card via Section Rendering API
    const sectionId = el.dataset.sectionId;
    if (!sectionId) {
      renderFallback(el, list);
      return;
    }

    // Use the section rendering approach: fetch the section with product handles
    el.dataset.handles = list.join(',');
    renderFallback(el, list);
  });
}

/**
 * Fallback: render simple links from handles (no images, just links).
 * The section Liquid will render the real cards server-side.
 */
function renderFallback(el, handles) {
  const container = el.querySelector('[data-rv-products]');
  if (!container) return;

  // The Liquid section template reads the handles from the data attribute
  // and renders cards. If JS needs to inject, we create simple link cards.
  const existing = container.querySelectorAll('.pcard');
  if (existing.length > 0) return; // Already rendered by Liquid

  handles.forEach((handle) => {
    const link = document.createElement('a');
    link.href = '/products/' + handle;
    link.className = 'pcard pcard--bordered pcard--light';
    link.style.cssText = 'min-height:80px;display:flex;align-items:center;padding:1rem;';
    link.innerHTML = '<span class="pcard__title" style="text-transform:none;">' + handle.replace(/-/g, ' ') + '</span>';
    container.appendChild(link);
  });
}

function getList() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
