/**
 * UTV Theme — Header
 */

import { trapFocus, removeTrapFocus } from '@theme/focus';

export function init() {
  initMobileMenu();
  initSubmenus();
}

function initMobileMenu() {
  const openBtn = document.querySelector('[data-mobile-menu-toggle]');
  const closeBtn = document.querySelector('[data-mobile-menu-close]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!openBtn || !menu) return;

  function openMenu() {
    menu.classList.remove('hidden');
    menu.classList.add('flex');
    menu.setAttribute('aria-expanded', 'true');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    trapFocus(menu);
  }

  function closeMenu() {
    menu.classList.add('hidden');
    menu.classList.remove('flex');
    menu.setAttribute('aria-expanded', 'false');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    removeTrapFocus();
  }

  openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      openBtn.focus();
    }
  });
}

function initSubmenus() {
  document.querySelectorAll('[data-mobile-submenu-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.header__mobile-item');
      const submenu = item.querySelector('.header__mobile-submenu');
      const isOpen = !submenu.classList.contains('hidden');

      // Close siblings
      item.parentElement.querySelectorAll('.header__mobile-submenu').forEach((s) => {
        s.classList.add('hidden');
      });
      item.parentElement.querySelectorAll('[data-mobile-submenu-toggle]').forEach((b) => {
        b.setAttribute('aria-expanded', 'false');
        b.querySelector('.icon-chevron')?.style.removeProperty('transform');
      });

      if (!isOpen) {
        submenu.classList.remove('hidden');
        btn.setAttribute('aria-expanded', 'true');
        btn.querySelector('.icon-chevron').style.transform = 'rotate(180deg)';
      }
    });
  });
}
