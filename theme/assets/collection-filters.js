/**
 * UTV Theme — Collection Filters
 *
 * Mobile filter drawer toggle.
 */

export function init() {
  const sidebar = document.querySelector('[data-filter-sidebar]');
  if (!sidebar) return;

  // Open
  document.querySelectorAll('[data-filter-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sidebar.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });

  // Close
  document.querySelectorAll('[data-filter-close]').forEach((el) => {
    el.addEventListener('click', () => {
      sidebar.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });

  // Escape
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) {
      sidebar.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });
}
