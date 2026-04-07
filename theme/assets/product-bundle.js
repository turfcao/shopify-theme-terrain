/**
 * UTV Theme — Product Bundle
 *
 * Stateful bundle builder: group-based product selection,
 * live summary with discount calculation, batch add-to-cart.
 */

import { fetchConfig, formatMoney } from '@theme/utilities';
import { CartAddEvent, CartUpdateEvent } from '@theme/events';
import { open as openDrawer, updateBadge } from '@theme/cart-drawer';

export function init() {
  document.querySelectorAll('[data-product-bundle]').forEach(initBundle);
}

function initBundle(section) {
  const config = {
    min: +section.dataset.pbMin || 1,
    discount: +section.dataset.pbDiscount || 0,
    unique: section.dataset.pbUnique === 'true',
    slots: +section.dataset.pbSlots || 6,
  };

  const state = { items: [] };

  // --- Tabs ---
  const tabs = section.querySelectorAll('[data-pb-tab]');
  const panels = section.querySelectorAll('[data-pb-panel]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = tab.dataset.pbTab;
      tabs.forEach((t) => { t.classList.remove('pb__tab--active'); t.setAttribute('aria-selected', 'false'); });
      panels.forEach((p) => p.classList.remove('pb__panel--active'));
      tab.classList.add('pb__tab--active');
      tab.setAttribute('aria-selected', 'true');
      const target = section.querySelector(`[data-pb-panel="${idx}"]`);
      if (target) target.classList.add('pb__panel--active');
    });
  });

  // --- Card selection ---
  section.querySelectorAll('[data-pb-card]').forEach((card) => {
    if (card.classList.contains('pb__card--placeholder')) return;

    card.addEventListener('click', () => {
      const variantId = card.dataset.pbVariantId;
      const existing = state.items.findIndex((i) => i.variantId === variantId);

      if (existing !== -1) {
        // Deselect
        state.items.splice(existing, 1);
        card.classList.remove('pb__card--selected');
      } else {
        // Check unique constraint
        if (config.unique && state.items.some((i) => i.variantId === variantId)) return;
        // Check slot limit
        if (state.items.length >= config.slots) return;

        state.items.push({
          variantId,
          productId: card.dataset.pbProductId,
          price: +card.dataset.pbPrice,
          comparePrice: +card.dataset.pbComparePrice,
          title: card.dataset.pbTitle,
          image: card.dataset.pbImage,
          url: card.dataset.pbUrl,
          group: +card.dataset.pbGroup,
        });
        card.classList.add('pb__card--selected');
      }

      render(section, state, config);
    });
  });

  // --- Add all to cart ---
  const addBtn = section.querySelector('[data-pb-add-all]');
  const mobileAddBtn = section.querySelector('[data-pb-mobile-add]');

  function handleAddAll() {
    if (state.items.length === 0) return;
    const btn = addBtn;
    const mBtn = mobileAddBtn;
    if (btn) { btn.disabled = true; btn.textContent = btn.dataset.adding || 'Adding...'; }
    if (mBtn) { mBtn.disabled = true; }

    const items = state.items.map((i) => ({ id: +i.variantId, quantity: 1 }));

    fetch(Theme.routes.cart_add_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify({ items }),
    })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(() =>
        fetch(Theme.routes.cart_url + '.js', fetchConfig()).then((r) => r.json())
      )
      .then((cart) => {
        updateBadge(cart.item_count);
        document.dispatchEvent(new CartAddEvent({ cart }));
        document.dispatchEvent(new CartUpdateEvent({ cart }));
        openDrawer();

        // Reset bundle
        state.items = [];
        section.querySelectorAll('.pb__card--selected').forEach((c) => c.classList.remove('pb__card--selected'));
        render(section, state, config);

        if (btn) {
          btn.textContent = Theme.translations.added || 'Added!';
          setTimeout(() => { btn.textContent = btn.dataset.label || 'Add all to cart'; btn.disabled = false; }, 1500);
        }
        if (mBtn) { mBtn.disabled = false; }
      })
      .catch(() => {
        if (btn) { btn.textContent = btn.dataset.label || 'Add all to cart'; btn.disabled = false; }
        if (mBtn) { mBtn.disabled = false; }
      });
  }

  if (addBtn) {
    addBtn.dataset.label = addBtn.textContent;
    addBtn.addEventListener('click', handleAddAll);
  }
  if (mobileAddBtn) {
    mobileAddBtn.addEventListener('click', handleAddAll);
  }
}

function render(section, state, config) {
  const count = state.items.length;
  const subtotal = state.items.reduce((sum, i) => sum + i.price, 0);
  const meetsMin = count >= config.min;
  const discountAmount = meetsMin && config.discount > 0 ? Math.round(subtotal * config.discount / 100) : 0;
  const total = subtotal - discountAmount;

  // Count label
  section.querySelectorAll('[data-pb-count]').forEach((el) => { el.textContent = count; });

  // Slots
  const slotsContainer = section.querySelector('[data-pb-slots]');
  if (slotsContainer) {
    const slots = slotsContainer.querySelectorAll('[data-pb-slot]');
    slots.forEach((slot, idx) => {
      const item = state.items[idx];
      if (item) {
        slot.classList.remove('pb__summary-slot--empty');
        slot.innerHTML = `<img src="${item.image}" alt="${item.title}" width="48" height="48" loading="lazy">
          <button class="pb__summary-slot-remove" data-pb-remove="${item.variantId}" aria-label="Remove">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>`;
      } else {
        slot.classList.add('pb__summary-slot--empty');
        slot.innerHTML = '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
      }
    });

    // Bind remove buttons
    slotsContainer.querySelectorAll('[data-pb-remove]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const vid = btn.dataset.pbRemove;
        const idx = state.items.findIndex((i) => i.variantId === vid);
        if (idx !== -1) {
          state.items.splice(idx, 1);
          // Deselect the card
          const card = section.querySelector(`[data-pb-variant-id="${vid}"]`);
          if (card) card.classList.remove('pb__card--selected');
          render(section, state, config);
        }
      });
    });
  }

  // Subtotal
  section.querySelectorAll('[data-pb-subtotal]').forEach((el) => { el.textContent = formatMoney(subtotal); });

  // Discount row
  const discountRow = section.querySelector('[data-pb-discount-row]');
  if (discountRow) {
    discountRow.style.display = discountAmount > 0 ? '' : 'none';
  }
  section.querySelectorAll('[data-pb-discount-amount]').forEach((el) => { el.textContent = '-' + formatMoney(discountAmount); });

  // Total
  section.querySelectorAll('[data-pb-total]').forEach((el) => { el.textContent = formatMoney(total); });

  // Rule highlight
  const ruleEl = section.querySelector('[data-pb-rule]');
  if (ruleEl) {
    ruleEl.classList.toggle('pb__summary-rule--met', meetsMin);
  }

  // Add-all buttons enabled state
  const addBtn = section.querySelector('[data-pb-add-all]');
  const mobileAdd = section.querySelector('[data-pb-mobile-add]');
  if (addBtn) addBtn.disabled = count === 0;
  if (mobileAdd) mobileAdd.disabled = count === 0;

  // Mobile bar
  section.querySelectorAll('[data-pb-mobile-count]').forEach((el) => { el.textContent = count; });
  section.querySelectorAll('[data-pb-mobile-total]').forEach((el) => { el.textContent = formatMoney(total); });

  const mobileBar = section.querySelector('[data-pb-mobile-bar]');
  if (mobileBar) {
    mobileBar.classList.toggle('pb__mobile-bar--visible', count > 0);
  }
}
