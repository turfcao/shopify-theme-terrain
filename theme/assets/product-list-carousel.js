/**
 * UTV Theme — Product List Carousel
 */

export function init() {
  document.querySelectorAll('[data-product-list-carousel]').forEach((el) => {
    const track = el.querySelector('[data-product-list-track]');
    const prev = el.querySelector('[data-pl-prev]');
    const next = el.querySelector('[data-pl-next]');
    if (!track) return;

    let offset = 0;
    const gap = 24; // 1.5rem

    function getMaxScroll() {
      return Math.max(0, track.scrollWidth - el.offsetWidth);
    }

    function slide(delta) {
      const step = el.offsetWidth * 0.8;
      offset = Math.max(0, Math.min(offset + delta * step, getMaxScroll()));
      track.style.transform = 'translateX(-' + offset + 'px)';
    }

    if (prev) prev.addEventListener('click', () => slide(-1));
    if (next) next.addEventListener('click', () => slide(1));

    // Touch swipe
    let startX = 0, deltaX = 0, dragging = false;
    track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; deltaX = 0; dragging = true; track.style.transition = 'none'; }, { passive: true });
    track.addEventListener('touchmove', (e) => { if (!dragging) return; deltaX = e.touches[0].clientX - startX; track.style.transform = 'translateX(-' + (offset - deltaX) + 'px)'; }, { passive: true });
    track.addEventListener('touchend', () => { if (!dragging) return; dragging = false; track.style.transition = 'transform .4s ease'; offset = Math.max(0, Math.min(offset - deltaX, getMaxScroll())); track.style.transform = 'translateX(-' + offset + 'px)'; });
    track.addEventListener('dragstart', (e) => e.preventDefault());
  });
}
