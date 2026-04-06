/**
 * UTV Theme — Custom Events
 *
 * Loose coupling between components via custom DOM events.
 */

export const ThemeEvents = Object.freeze({
  cartAdd: 'utv:cart:add',
  cartUpdate: 'utv:cart:update',
  cartError: 'utv:cart:error',
  drawerOpen: 'utv:drawer:open',
  drawerClose: 'utv:drawer:close',
});

function createEvent(name) {
  return class extends CustomEvent {
    static eventName = name;
    constructor(detail = {}) {
      super(name, { bubbles: true, detail });
    }
  };
}

export const CartAddEvent = createEvent(ThemeEvents.cartAdd);
export const CartUpdateEvent = createEvent(ThemeEvents.cartUpdate);
export const CartErrorEvent = createEvent(ThemeEvents.cartError);
