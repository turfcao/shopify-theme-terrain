/**
 * UTV Theme — Focus Management
 */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
let _handler = null;

export function trapFocus(container) {
  removeTrapFocus();
  const focusable = () => [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);

  _handler = (e) => {
    if (e.key !== 'Tab') return;
    const els = focusable();
    if (!els.length) return;
    const first = els[0];
    const last = els[els.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  container.addEventListener('keydown', _handler);

  const els = focusable();
  if (els.length) els[0].focus();
}

export function removeTrapFocus() {
  if (_handler) {
    document.removeEventListener('keydown', _handler);
    _handler = null;
  }
}
