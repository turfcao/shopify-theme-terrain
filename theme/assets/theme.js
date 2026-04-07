/**
 * UTV Theme — Entry Point
 *
 * Architecture: ES modules + import map (same pattern as Shopify official themes).
 * All code is original.
 */

import { onDocumentReady } from '@theme/utilities';
import { init as initHeader } from '@theme/header';
import { init as initCartDrawer } from '@theme/cart-drawer';
import { init as initProductForm } from '@theme/product-form';
import { init as initCartPage } from '@theme/cart-page';
import { init as initGallery } from '@theme/product-gallery';
import { init as initFilters } from '@theme/collection-filters';
import { init as initPlCarousel } from '@theme/product-list-carousel';
import { init as initPredictiveSearch } from '@theme/predictive-search';
import { init as initRecentlyViewed } from '@theme/recently-viewed';
import { init as initStickyAtc } from '@theme/sticky-atc';
import { init as initQuickAdd } from '@theme/quick-add';
import { init as initViewTransitions } from '@theme/view-transitions';
import { init as initProductBundle } from '@theme/product-bundle';

function init() {
  initHeader();
  initCartDrawer();
  initProductForm();
  initCartPage();
  initGallery();
  initFilters();
  initPlCarousel();
  initPredictiveSearch();
  initRecentlyViewed();
  initStickyAtc();
  initQuickAdd();
  initViewTransitions();
  initProductBundle();
}

onDocumentReady(init);
document.addEventListener('shopify:section:load', init);
