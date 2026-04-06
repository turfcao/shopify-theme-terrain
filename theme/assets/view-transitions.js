/**
 * UTV Theme — View Transitions
 *
 * Smooth page-to-page navigation using the View Transitions API.
 * Falls back to normal navigation when unsupported.
 */

export function init() {
  if (!document.startViewTransition) return;

  // Intercept same-origin link clicks for SPA-like transitions
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const url = new URL(link.href, location.origin);

    // Only intercept same-origin, non-anchor, standard navigations
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.closest('[data-no-transition]')) return;

    e.preventDefault();

    document.startViewTransition(async () => {
      const res = await fetch(url.href);
      if (!res.ok) { location.href = url.href; return; }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');

      // Swap main content
      const newMain = doc.querySelector('#MainContent');
      const oldMain = document.querySelector('#MainContent');
      if (newMain && oldMain) {
        oldMain.replaceWith(newMain);
      }

      // Update title
      document.title = doc.title;

      // Update URL
      history.pushState({}, '', url.href);

      // Re-init theme JS for new content
      window.dispatchEvent(new Event('utv:navigate'));
      document.dispatchEvent(new Event('shopify:section:load'));
    });
  });

  // Handle browser back/forward
  window.addEventListener('popstate', () => {
    document.startViewTransition(async () => {
      const res = await fetch(location.href);
      if (!res.ok) { location.reload(); return; }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');

      const newMain = doc.querySelector('#MainContent');
      const oldMain = document.querySelector('#MainContent');
      if (newMain && oldMain) {
        oldMain.replaceWith(newMain);
      }

      document.title = doc.title;
      document.dispatchEvent(new Event('shopify:section:load'));
    });
  });
}
