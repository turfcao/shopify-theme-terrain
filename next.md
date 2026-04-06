# UTV Theme — Remaining Tasks

## Medium Priority

### ~~1. Recently Viewed Products~~ ✓
### ~~2. Sticky Add-to-Cart Bar on PDP~~ ✓
### ~~3. Quick Add Modal on Product Cards~~ ✓
### ~~4. Color Scheme System~~ ✓

## Low Priority

### ~~5. Page Transition Animations~~ ✓
### ~~6. Missing Generic Sections~~ ✓
### ~~7. Password Page Enhancement~~ ✓

## Tech Debt

### 8. Test File Location
- `script/product-gallery.test.py` should be `test/product-gallery.test.py`
- Fix: `mv script/ test/`

### ~~9. Theme Check Lint~~ ✓
### ~~10. Performance Audit~~ ✓
### ~~11. Old CSS Cleanup~~ ✓
### ~~12. Inline SVG Consolidation~~ ✓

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
- [x] Recently Viewed Products (wired up: import map, theme.js, data-product-handle, product.json)
- [x] Sticky Add-to-Cart bar (IntersectionObserver, variant sync, toggle setting)
- [x] Quick Add Modal (Section Rendering API fetch, dialog, product-card trigger)
- [x] Color Scheme system (3 named schemes in settings, `--scheme-*` CSS vars, migrated all sections from light/dark)
- [x] View Transitions API (SPA-like page navigation, `#MainContent` swap, popstate, reduced-motion)
- [x] Divider section (configurable thickness, width, color scheme)
- [x] Custom Liquid section (freeform Liquid/HTML injection)
- [x] Image with Text section (side-by-side layout, reversible, CTA button)
- [x] Marquee section (scrolling text banner, pause on hover, configurable speed)
- [x] Password page (logo, countdown timer, newsletter, social links, password toggle)
- [x] Theme Check Lint: all section schemas localized with `t:` keys (EN + JA)
- [x] Performance: font-face 11→7, hero preload + fetchpriority, img sizes on product cards + gallery
- [x] Old CSS: removed orphaned `.product-grid` rules
- [x] SVG consolidation: `icon.liquid` snippet for 8 duplicated icons, replaced across 7 sections
