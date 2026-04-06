# UTV Theme — Remaining Tasks

## Medium Priority

### 1. Recently Viewed Products (IN PROGRESS)
- **Status**: JS module `assets/recently-viewed.js` and section `sections/recently-viewed.liquid` created
- **TODO**: 
  - Register in import map (`snippets/scripts.liquid`) and `assets/theme.js`
  - Add `data-product-handle="{{ product.handle }}"` to PDP (`sections/main-product.liquid` line 21)
  - Add section to `templates/product.json` order
  - Test localStorage tracking + rendering

### 2. Sticky Add-to-Cart Bar on PDP
- Fixed bottom bar appears when user scrolls past the main ATC button
- Shows: product title, price, variant select (if multiple), ATC button
- JS: IntersectionObserver on main ATC button, toggle bar visibility
- Files needed: `assets/sticky-atc.js`, CSS in `base.css`, HTML in `main-product.liquid`
- Reference: Horizon has `sticky-add-to-cart.js` (12KB)

### 3. Quick Add Modal on Product Cards
- Clicking ATC button on `product-card.liquid` opens a small modal
- Modal fetches product form via Section Rendering API (no page navigation)
- Shows variant picker + quantity + ATC button
- Files needed: `snippets/quick-add.liquid`, `assets/quick-add.js`, CSS
- Update `snippets/product-card.liquid` to include quick-add trigger

### 4. Color Scheme System
- Define multiple named color schemes in `settings_schema.json` (e.g. scheme-1, scheme-2, scheme-3)
- Each section gets a `color_scheme` select setting
- CSS: `.color-scheme-1 { --color-bg: ...; --color-text: ...; }` etc.
- Horizon approach: each scheme has foreground, background, accent, border colors
- Affects: all sections that currently have `light/dark` toggle → replace with scheme picker

## Low Priority

### 5. Page Transition Animations
- View Transitions API for smooth page-to-page navigation
- Already partially supported (zoom dialog uses `startViewTransition`)
- Needs: `assets/view-transitions.js` + CSS `::view-transition-*` rules

### 6. Missing Generic Sections
- `divider.liquid` — simple horizontal rule with configurable spacing
- `custom-liquid.liquid` — freeform Liquid/HTML block for merchant code injection
- `image-with-text.liquid` — side-by-side image + text layout (common in Dawn/Horizon)
- `marquee.liquid` — scrolling text banner

### 7. Password Page Enhancement
- Current `password.liquid` is minimal
- Add: newsletter signup, social links, custom branding, countdown timer

## Tech Debt

### 8. Test File Location
- `script/product-gallery.test.py` should be `test/product-gallery.test.py`
- Fix: `mv script/ test/`

### 9. Theme Check Lint
- Run `shopify theme check --path theme` and fix all violations
- Common issues: missing `loading` attributes, deprecated Liquid filters, schema validation

### 10. Performance Audit
- Run Lighthouse on key pages (home, PDP, collection)
- Known areas to check:
  - 11 `@font-face` declarations — are all weights used?
  - Image `sizes` attribute missing on most `<img>` tags
  - CSS file ~850 lines — consider splitting critical/non-critical
  - No `<link rel="preload">` for hero images

### 11. Old CSS Cleanup
- `.product-grid` and `.product-grid--3/4` classes may have orphaned CSS
- Audit: `grep -rn "product-grid" theme/sections/ theme/snippets/` vs `base.css`

### 12. Inline SVG Consolidation (Optional)
- 40+ inline SVGs across sections — could centralize into an icon snippet
- Previous `icon.liquid` was deleted (never used)
- Decision: keep inline (simpler, no render overhead) or rebuild icon system

---

## Completed This Session

- [x] Typography system (Horizon-style, 4 fonts, per-heading controls)
- [x] Mega menu (drill-down mobile, chevron flip desktop)
- [x] Footer restructure (3-row, mobile accordion, social/payment blocks)
- [x] Product media gallery (grid/carousel, zoom dialog, pinch-zoom, variant sync)
- [x] Collection page (filter sidebar, mobile drawer)
- [x] Product list (grid/carousel, light/dark, bordered/flat, ATC button)
- [x] 404 + Search page redesign
- [x] Product card snippet (unified, replaces old .product-card__ system)
- [x] Predictive search
- [x] Product recommendations
- [x] Breadcrumbs snippet
- [x] Dead CSS cleanup
- [x] Gallery JS bug fixes (dots sync, variant closed-loop, hint mode, idempotent init)
- [x] Footer accordion (mobile collapsed, desktop always open)
- [x] Social media icons (22 SVGs, footer block, header locale selector)
- [x] Payment icons (Shopify native `payment_type_svg_tag`)
- [x] Country flag emoji
- [x] All schemas internationalized (EN + JA)
- [x] CDP test script for gallery modes
