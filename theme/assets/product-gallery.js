/**
 * UTV Theme — Product Gallery
 *
 * Carousel  — touch swipe, arrows, dots/counter, thumbnail sync
 * Zoom      — native <dialog>, hi-res images, thumbnail nav, keyboard nav
 * Variant   — listens for variant change, updates active slide
 */

const INIT_FLAG = 'data-gallery-init';

// Track document-level listeners for cleanup on section unload
const docListeners = new WeakMap();

export function init() {
  document.querySelectorAll('[data-product-gallery]').forEach((gallery) => {
    if (gallery.hasAttribute(INIT_FLAG)) return;
    gallery.setAttribute(INIT_FLAG, '1');

    const carouselEl = gallery.querySelector('[data-carousel]');
    const zoomDialog = gallery.querySelector('[data-zoom-dialog]');

    const carousel = carouselEl ? initCarousel(gallery, carouselEl) : null;
    const zoom = zoomDialog ? initZoom(gallery, zoomDialog, carousel) : null;

    initGridZoomTriggers(gallery, zoom);
    initVariantListener(gallery, carousel);
    initHoverPreload(gallery);
    initDesktopThumbs(gallery, carousel);
  });
}

/* ========================================================================
   Carousel
   ======================================================================== */

function initCarousel(gallery, carouselEl) {
  const track = carouselEl.querySelector('[data-carousel-track]');
  const prevBtn = carouselEl.querySelector('[data-carousel-prev]');
  const nextBtn = carouselEl.querySelector('[data-carousel-next]');

  if (!track) return null;

  // Collect ALL pagination groups (mobile + desktop render separate sets)
  const allDotContainers = [...gallery.querySelectorAll('[data-carousel-dots]')];
  const allCounterCurrents = [...gallery.querySelectorAll('[data-current]')];

  let current = 0;
  let touchStartX = 0;
  let touchDeltaX = 0;
  let isDragging = false;

  function getSlides() {
    return [...carouselEl.querySelectorAll('.pdp__media-carousel-slide')];
  }

  // Measure actual slide width (accounts for hint mode where slides are <100%)
  function getSlideWidthPercent() {
    if (!track.offsetWidth) return 100;
    const first = carouselEl.querySelector('.pdp__media-carousel-slide');
    return first ? (first.offsetWidth / track.offsetWidth) * 100 : 100;
  }

  function goTo(index, animate) {
    const allSlides = getSlides();
    if (!allSlides.length) return;
    current = Math.max(0, Math.min(index, allSlides.length - 1));

    track.style.transition = animate === false ? 'none' : 'transform .3s ease';
    track.style.transform = 'translateX(-' + (current * getSlideWidthPercent()) + '%)';

    // Sync all dot containers
    allDotContainers.forEach((container) => {
      [...container.querySelectorAll('.pdp__media-dot')].forEach((dot, i) => {
        dot.classList.toggle('is-active', i === current);
        dot.setAttribute('aria-selected', String(i === current));
      });
    });

    // Sync all counter elements
    allCounterCurrents.forEach((el) => { el.textContent = current + 1; });

    // Mark active slide + dispatch
    allSlides.forEach((s, i) => s.classList.toggle('is-active', i === current));
    gallery.dispatchEvent(new CustomEvent('gallery:slide-change', {
      detail: { index: current, mediaId: allSlides[current]?.dataset.mediaId }
    }));
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

  allDotContainers.forEach((container) => {
    container.addEventListener('click', (e) => {
      const dot = e.target.closest('.pdp__media-dot');
      if (dot?.dataset.index != null) goTo(parseInt(dot.dataset.index, 10));
    });
  });

  // Touch swipe
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX; touchDeltaX = 0; isDragging = true;
    track.style.transition = 'none';
  }, { passive: true });

  track.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    touchDeltaX = e.touches[0].clientX - touchStartX;
    const slideW = getSlideWidthPercent();
    const drag = (touchDeltaX / track.offsetWidth) * 100;
    track.style.transform = 'translateX(' + (-(current * slideW) + drag) + '%)';
  }, { passive: true });

  track.addEventListener('touchend', () => {
    if (!isDragging) return;
    isDragging = false;
    goTo(Math.abs(touchDeltaX) > 40 ? current + (touchDeltaX > 0 ? -1 : 1) : current);
  });

  track.addEventListener('dragstart', (e) => e.preventDefault());

  return {
    goTo,
    getCurrent: () => current,
    getTotal: () => getSlides().length,
    goToMediaId(mediaId) {
      const idx = getSlides().findIndex((s) => s.dataset.mediaId === String(mediaId));
      if (idx >= 0) goTo(idx);
    }
  };
}

/* ========================================================================
   Zoom Dialog
   ======================================================================== */

function initZoom(gallery, dialog, carousel) {
  const closeBtn = dialog.querySelector('[data-zoom-close]');
  const zoomGallery = dialog.querySelector('[data-zoom-gallery]');
  const thumbsContainer = dialog.querySelector('[data-zoom-thumbs]');

  let currentZoomIndex = 0;

  function getZoomSlides() { return [...dialog.querySelectorAll('.pdp__zoom-slide')]; }
  function getZoomThumbs() { return [...dialog.querySelectorAll('.pdp__zoom-thumb')]; }

  function open(startIndex) {
    currentZoomIndex = startIndex || 0;
    startViewTransition(() => {
      dialog.showModal();
      scrollToSlide(currentZoomIndex, false);
      updateThumbs(currentZoomIndex);
    });
    document.body.style.overflow = 'hidden';
  }

  function close() {
    startViewTransition(() => { dialog.close(); });
    document.body.style.overflow = '';
  }

  function scrollToSlide(index, smooth) {
    const slides = getZoomSlides();
    if (index < 0 || index >= slides.length) return;
    currentZoomIndex = index;
    slides[index]?.scrollIntoView({ behavior: smooth === false ? 'instant' : 'smooth', block: 'nearest', inline: 'start' });
    updateThumbs(index);
  }

  function updateThumbs(index) {
    getZoomThumbs().forEach((t, i) => {
      t.classList.toggle('is-active', i === index);
      t.setAttribute('aria-selected', String(i === index));
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); scrollToSlide(currentZoomIndex + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToSlide(currentZoomIndex - 1, true); }
  });

  if (thumbsContainer) {
    thumbsContainer.addEventListener('click', (e) => {
      const thumb = e.target.closest('[data-zoom-thumb-index]');
      if (thumb) scrollToSlide(parseInt(thumb.dataset.zoomThumbIndex, 10), true);
    });
  }

  if (zoomGallery) {
    let scrollTimer = null;
    zoomGallery.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const slides = getZoomSlides();
        const rect = zoomGallery.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        for (let i = 0; i < slides.length; i++) {
          const r = slides[i].getBoundingClientRect();
          if (r.left <= center && r.right >= center) { currentZoomIndex = i; updateThumbs(i); break; }
        }
      }, 100);
    }, { passive: true });
  }

  initPinchZoom(dialog);

  gallery.querySelectorAll('.pdp__media-carousel-slide [data-zoom]').forEach((el) => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const slide = el.closest('.pdp__media-carousel-slide');
      const index = slide ? parseInt(slide.dataset.index, 10) : 0;
      const imageIndices = getImageSlideIndices(gallery, '.pdp__media-carousel-slide');
      const zoomIdx = imageIndices.indexOf(index);
      open(zoomIdx >= 0 ? zoomIdx : 0);
    });
  });

  return { open, close, scrollToSlide };
}

/* ========================================================================
   Grid Zoom Triggers
   ======================================================================== */

function initGridZoomTriggers(gallery, zoom) {
  if (!zoom) return;
  gallery.querySelectorAll('.pdp__media-grid-item [data-zoom]').forEach((el) => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const item = el.closest('.pdp__media-grid-item');
      const index = item ? parseInt(item.dataset.index, 10) : 0;
      const imageIndices = getImageSlideIndices(gallery, '.pdp__media-grid-item');
      const zoomIdx = imageIndices.indexOf(index);
      zoom.open(zoomIdx >= 0 ? zoomIdx : 0);
    });
  });
}

/* ========================================================================
   Variant Listener
   Dispatches from variant <select> and listens for variant:change events.
   Uses data-media-id on <option> to jump carousel to variant image.
   Falls back to fetching product.js if attribute is missing.
   ======================================================================== */

function initVariantListener(gallery, carousel) {
  if (!carousel) return;

  // Clean up previous document listener if section reloads
  const prev = docListeners.get(gallery);
  if (prev) { document.removeEventListener('variant:change', prev); }

  const handler = (e) => {
    const variant = e.detail?.variant;
    if (variant?.featured_media) carousel.goToMediaId(variant.featured_media.id);
  };
  document.addEventListener('variant:change', handler);
  docListeners.set(gallery, handler);

  // Wire variant <select> to jump carousel
  const section = gallery.closest('.shopify-section') || document;
  section.querySelectorAll('select[name="id"]').forEach((select) => {
    select.addEventListener('change', () => {
      const option = select.options[select.selectedIndex];
      if (!option) return;
      if (option.dataset.mediaId) { carousel.goToMediaId(option.dataset.mediaId); return; }
      // Fallback: fetch product JSON (only when data-media-id is missing)
      fetch(window.location.pathname + '.js')
        .then((r) => r.json())
        .then((product) => {
          const v = product.variants.find((v) => String(v.id) === option.value);
          if (v?.featured_media) carousel.goToMediaId(v.featured_media.id);
        })
        .catch(() => {});
    });
  });
}

/* ========================================================================
   Helpers
   ======================================================================== */

function getImageSlideIndices(gallery, selector) {
  return [...gallery.querySelectorAll(selector)]
    .map((item, i) => item.querySelector('[data-media-type="image"]') ? i : -1)
    .filter((i) => i >= 0);
}

function startViewTransition(cb) {
  if (document.startViewTransition) return document.startViewTransition(cb);
  cb();
}

/* ========================================================================
   Hi-res Hover Preload
   Prefetches hi-res image on first hover. Uses <link rel=prefetch>
   which the browser can discard under memory pressure.
   ======================================================================== */

function initHoverPreload(gallery) {
  gallery.querySelectorAll('[data-zoom]').forEach((item) => {
    item.addEventListener('pointerenter', () => {
      const img = item.querySelector('[data-max-resolution]');
      if (!img) return;
      const src = img.dataset.maxResolution;
      if (!src || item.dataset.preloaded) return;
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = src;
      link.as = 'image';
      document.head.appendChild(link);
      item.dataset.preloaded = '1';
    }, { once: true });
  });
}

/* ========================================================================
   Desktop Thumbnails Sync
   ======================================================================== */

function initDesktopThumbs(gallery, carousel) {
  const container = gallery.querySelector('.pdp__media-thumbs--desktop');
  if (!container || !carousel) return;

  container.addEventListener('click', (e) => {
    const thumb = e.target.closest('[data-thumb-index]');
    if (thumb) carousel.goTo(parseInt(thumb.dataset.thumbIndex, 10));
  });

  gallery.addEventListener('gallery:slide-change', (e) => {
    container.querySelectorAll('.pdp__media-thumb').forEach((t, i) => {
      t.setAttribute('aria-selected', String(i === e.detail.index));
    });
  });
}

/* ========================================================================
   Mobile Pinch-Zoom (inside zoom dialog)
   Supports double-tap toggle (1x ↔ 2.5x) and two-finger pinch (1x–5x).
   ======================================================================== */

function initPinchZoom(dialog) {
  const zoomGal = dialog.querySelector('[data-zoom-gallery]');
  if (!zoomGal) return;

  let scale = 1, startDist = 0, startScale = 1, lastTap = 0;

  function dist(t) {
    const dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function apply(el) { el.style.transform = 'scale(' + scale + ')'; }
  function reset(el) { scale = 1; el.style.transform = ''; }

  zoomGal.addEventListener('touchstart', (e) => {
    const slide = e.target.closest('.pdp__zoom-slide');
    if (!slide) return;
    const now = Date.now();
    if (e.touches.length === 1 && now - lastTap < 300) {
      e.preventDefault();
      const t = slide.querySelector('img') || slide;
      scale > 1 ? reset(t) : (scale = 2.5, apply(t));
    }
    lastTap = now;
    if (e.touches.length === 2) { e.preventDefault(); startDist = dist(e.touches); startScale = scale; }
  }, { passive: false });

  zoomGal.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 2) return;
    const slide = e.target.closest('.pdp__zoom-slide');
    if (!slide) return;
    e.preventDefault();
    scale = Math.min(5, Math.max(1, startScale * (dist(e.touches) / startDist)));
    apply(slide.querySelector('img') || slide);
  }, { passive: false });

  zoomGal.addEventListener('touchend', (e) => {
    if (scale <= 1.05) {
      const slide = e.target.closest('.pdp__zoom-slide');
      if (slide) reset(slide.querySelector('img') || slide);
      scale = 1;
    }
  });
}
