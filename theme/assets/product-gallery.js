/**
 * UTV Theme — Product Gallery
 *
 * Carousel (swipe + arrows + dots), image zoom, thumbnail switching.
 */

export function init() {
  initCarousels();
  initZoom();
  initThumbnails();
}

/* ========================================
   Carousel
   ======================================== */

function initCarousels() {
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('[data-carousel-track]');
    const slides = [...carousel.querySelectorAll('.pdp__carousel-slide')];
    const prev = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    const dots = [...carousel.querySelectorAll('.pdp__carousel-dot')];
    const counter = carousel.querySelector('[data-current]');
    if (!track || slides.length < 2) return;

    let current = 0;

    function goTo(i) {
      current = Math.max(0, Math.min(i, slides.length - 1));
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === current));
      if (counter) counter.textContent = current + 1;
    }

    if (prev) prev.addEventListener('click', () => goTo(current - 1));
    if (next) next.addEventListener('click', () => goTo(current + 1));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => goTo(+dot.dataset.index));
    });

    // Touch swipe
    let startX = 0;
    let diffX = 0;
    track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; diffX = 0; }, { passive: true });
    track.addEventListener('touchmove', (e) => { diffX = e.touches[0].clientX - startX; }, { passive: true });
    track.addEventListener('touchend', () => {
      if (Math.abs(diffX) > 40) goTo(current + (diffX > 0 ? -1 : 1));
    });
  });
}

/* ========================================
   Image Zoom (click to toggle)
   ======================================== */

function initZoom() {
  document.querySelectorAll('[data-zoom]').forEach((wrap) => {
    const img = wrap.querySelector('.pdp__media-img');
    if (!img) return;

    wrap.addEventListener('click', (e) => {
      if (wrap.classList.contains('is-zoomed')) {
        wrap.classList.remove('is-zoomed');
      } else {
        const rect = wrap.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
        const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);
        wrap.style.setProperty('--zoom-x', x + '%');
        wrap.style.setProperty('--zoom-y', y + '%');
        wrap.classList.add('is-zoomed');
      }
    });

    wrap.addEventListener('mousemove', (e) => {
      if (!wrap.classList.contains('is-zoomed')) return;
      const rect = wrap.getBoundingClientRect();
      wrap.style.setProperty('--zoom-x', ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
      wrap.style.setProperty('--zoom-y', ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
    });

    wrap.addEventListener('mouseleave', () => wrap.classList.remove('is-zoomed'));
  });
}

/* ========================================
   Thumbnail Click (for grid layout)
   ======================================== */

function initThumbnails() {
  document.querySelectorAll('[data-product-gallery]').forEach((gallery) => {
    const thumbs = [...gallery.querySelectorAll('[data-thumbnail]')];
    const carousel = gallery.querySelector('[data-carousel]');
    const track = gallery.querySelector('[data-carousel-track]');
    if (!thumbs.length) return;

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const idx = +thumb.dataset.index;

        // Update active thumb
        thumbs.forEach((t) => t.classList.remove('pdp__thumb--active'));
        thumb.classList.add('pdp__thumb--active');

        // Scroll carousel if exists
        if (track) {
          track.style.transform = `translateX(-${idx * 100}%)`;
          gallery.querySelectorAll('.pdp__carousel-dot').forEach((d, i) =>
            d.classList.toggle('is-active', i === idx)
          );
          const counter = gallery.querySelector('[data-current]');
          if (counter) counter.textContent = idx + 1;
        }
      });
    });
  });
}
