/**
 * UTV Theme — Header
 *
 * Desktop: mega menu on hover with chevron flip
 * Mobile: drill-down navigation (main → sub with ← back + accordion categories)
 */

import { trapFocus, removeTrapFocus } from '@theme/focus';

export function init() {
  initDesktopMega();
  initMobileMenu();
}

/* ========================================
   Desktop: Mega menu hover + chevron flip
   ======================================== */

function initDesktopMega() {
  document.querySelectorAll('[data-mega-trigger]').forEach((trigger) => {
    trigger.addEventListener('mouseenter', () => trigger.classList.add('is-active'));
    trigger.addEventListener('mouseleave', () => trigger.classList.remove('is-active'));
  });
}

/* ========================================
   Mobile: Drill-down menu
   ======================================== */

function initMobileMenu() {
  const menu = document.querySelector('[data-mobile-menu]');
  if (!menu) return;

  const levels = menu.querySelectorAll('[data-mobile-level]');

  function showLevel(name) {
    levels.forEach((l) => l.classList.remove('is-active'));
    const target = menu.querySelector(`[data-mobile-level="${name}"]`);
    if (target) target.classList.add('is-active');
  }

  function openMenu() {
    menu.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    showLevel('main');
    trapFocus(menu);
  }

  function closeMenu() {
    menu.classList.remove('is-open');
    document.body.style.overflow = '';
    showLevel('main');
    removeTrapFocus();
  }

  // Open
  document.querySelectorAll('[data-mobile-menu-open]').forEach((btn) => {
    btn.addEventListener('click', openMenu);
  });

  // Close
  document.querySelectorAll('[data-mobile-menu-close]').forEach((btn) => {
    btn.addEventListener('click', closeMenu);
  });

  // Drill into sub-level
  menu.querySelectorAll('[data-mobile-drill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showLevel(btn.dataset.mobileDrill);
    });
  });

  // Back to main
  menu.querySelectorAll('[data-mobile-back]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showLevel('main');
    });
  });

  // Escape
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}
