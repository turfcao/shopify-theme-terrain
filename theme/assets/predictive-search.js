/**
 * UTV Theme — Predictive Search
 *
 * Opens search panel from header icon. Fetches results from Shopify's
 * predictive search API as user types. Debounces input at 300ms.
 */

import { debounce } from '@theme/utilities';

const INIT_FLAG = 'data-ps-init';

export function init() {
  document.querySelectorAll('[data-predictive-search]').forEach((el) => {
    if (el.hasAttribute(INIT_FLAG)) return;
    el.setAttribute(INIT_FLAG, '1');
    setup(el);
  });
}

function setup(container) {
  const input = container.querySelector('[data-predictive-input]');
  const resultsEl = container.querySelector('[data-predictive-results]');
  if (!input || !resultsEl) return;

  let abortController = null;

  function open() {
    container.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => input.focus());
  }

  function close() {
    container.classList.remove('is-open');
    document.body.style.overflow = '';
    input.value = '';
    resultsEl.innerHTML = '';
  }

  // Open triggers: header search icon
  document.querySelectorAll('[data-search-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); open(); });
  });

  // Close triggers
  container.querySelectorAll('[data-predictive-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && container.classList.contains('is-open')) close();
  });

  // Fetch on input
  const fetchResults = debounce((query) => {
    if (abortController) abortController.abort();
    if (!query || query.length < 2) { resultsEl.innerHTML = ''; return; }

    abortController = new AbortController();

    fetch(`${window.Shopify?.routes?.root || '/'}search/suggest.json?q=${encodeURIComponent(query)}&resources[type]=product,article,page&resources[limit]=6`, {
      signal: abortController.signal
    })
      .then((r) => r.json())
      .then((data) => render(data, query, resultsEl))
      .catch((err) => { if (err.name !== 'AbortError') console.error(err); });
  }, 300);

  input.addEventListener('input', () => fetchResults(input.value.trim()));

  // Submit form navigates to full search
  container.querySelector('form')?.addEventListener('submit', () => {
    close();
  });
}

function render(data, query, el) {
  const resources = data.resources?.results || {};
  const products = resources.products || [];
  const articles = resources.articles || [];
  const pages = resources.pages || [];

  if (!products.length && !articles.length && !pages.length) {
    el.innerHTML = '<p class="predictive-search__empty">No results for "' + escapeHtml(query) + '"</p>';
    return;
  }

  let html = '';

  if (products.length) {
    html += '<div class="predictive-search__group">';
    html += '<h3 class="predictive-search__group-title">Products</h3>';
    products.forEach((p) => {
      const img = p.featured_image?.url
        ? '<img src="' + p.featured_image.url.replace(/(\.\w+)$/, '_120x$1') + '" alt="" width="60" height="60" loading="lazy">'
        : '';
      const price = p.price ? formatPrice(p.price) : '';
      html += '<a href="' + p.url + '" class="predictive-search__item">'
        + '<div class="predictive-search__item-image">' + img + '</div>'
        + '<div class="predictive-search__item-info">'
        + '<span class="predictive-search__item-title">' + escapeHtml(p.title) + '</span>'
        + '<span class="predictive-search__item-price">' + price + '</span>'
        + '</div></a>';
    });
    html += '</div>';
  }

  if (articles.length) {
    html += '<div class="predictive-search__group">';
    html += '<h3 class="predictive-search__group-title">Articles</h3>';
    articles.forEach((a) => {
      html += '<a href="' + a.url + '" class="predictive-search__item">'
        + '<span class="predictive-search__item-title">' + escapeHtml(a.title) + '</span></a>';
    });
    html += '</div>';
  }

  if (pages.length) {
    html += '<div class="predictive-search__group">';
    html += '<h3 class="predictive-search__group-title">Pages</h3>';
    pages.forEach((pg) => {
      html += '<a href="' + pg.url + '" class="predictive-search__item">'
        + '<span class="predictive-search__item-title">' + escapeHtml(pg.title) + '</span></a>';
    });
    html += '</div>';
  }

  html += '<a href="/search?q=' + encodeURIComponent(query) + '" class="predictive-search__view-all">View all results</a>';

  el.innerHTML = html;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatPrice(cents) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: window.Shopify?.currency?.active || 'USD',
  }).format(parseFloat(cents));
}
