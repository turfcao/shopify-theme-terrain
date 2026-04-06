#!/usr/bin/env python3
"""
Product Media Gallery — Visual Regression Tests

Tests all display modes of the product gallery via Chrome DevTools Protocol (CDP).
Modifies product.json settings, navigates via CDP, and validates DOM structure.

Requirements:
  - Chrome running with --remote-debugging-port=9222
  - Shopify theme dev server running (default http://127.0.0.1:9292)
  - pip install websockets

Usage:
  python3 test/product-gallery.test.py
  python3 test/product-gallery.test.py --product-url /products/test2
  python3 test/product-gallery.test.py --cdp-port 9222 --base-url http://127.0.0.1:9292
"""

import asyncio
import json
import os
import sys
import time
import argparse
import shutil

# ---------- Config ----------

THEME_DIR = os.path.join(os.path.dirname(__file__), '..', 'theme')
PRODUCT_JSON = os.path.join(THEME_DIR, 'templates', 'product.json')
CDP_PORT = 9222
BASE_URL = 'http://127.0.0.1:9292'
PRODUCT_PATH = '/products/test2'
WAIT_AFTER_JSON_CHANGE = 4  # seconds for theme dev to pick up changes
WAIT_AFTER_NAVIGATE = 3


# ---------- Helpers ----------

def read_product_json():
    with open(PRODUCT_JSON) as f:
        return json.load(f)


def write_product_json(data):
    with open(PRODUCT_JSON, 'w') as f:
        json.dump(data, f, indent=2)


def set_gallery_settings(overrides: dict):
    """Merge gallery settings into product.json without touching blocks."""
    data = read_product_json()
    settings = data['sections']['main']['settings']
    # Remove all gallery-related keys first
    gallery_keys = [
        'gallery_layout', 'grid_columns', 'grid_gap', 'first_image_full',
        'mobile_pagination', 'desktop_pagination', 'image_ratio',
        'constrain_to_screen', 'media_fit', 'media_radius', 'media_full_width',
        'enable_zoom', 'enable_video_loop', 'hide_unselected_variants',
        'thumbnail_width', 'thumbnail_radius',
        'padding_top', 'padding_bottom', 'padding_left', 'padding_right',
    ]
    for k in gallery_keys:
        settings.pop(k, None)
    settings.update(overrides)
    write_product_json(data)


async def cdp_eval(ws, expr, msg_id=99):
    """Evaluate JS in Chrome and return the value."""
    await ws.send(json.dumps({
        "id": msg_id,
        "method": "Runtime.evaluate",
        "params": {"expression": expr}
    }))
    resp = json.loads(await ws.recv())
    return resp.get('result', {}).get('result', {}).get('value', None)


async def navigate_and_wait(ws, url, wait=WAIT_AFTER_NAVIGATE):
    await ws.send(json.dumps({
        "id": 1,
        "method": "Page.navigate",
        "params": {"url": url}
    }))
    await ws.recv()
    await asyncio.sleep(wait)


async def get_gallery_state(ws):
    """Snapshot the gallery DOM state into a dict."""
    raw = await cdp_eval(ws, """
        (function() {
            var g = document.querySelector('[data-product-gallery]');
            if (!g) return JSON.stringify({error: 'no gallery found'});

            var grid = document.querySelector('.pdp__media-grid');
            var carousel = document.querySelector('.pdp__media-carousel');

            return JSON.stringify({
                galleryClasses: g.className,
                galleryStyle: g.style.cssText.substring(0, 200),

                gridDisplay: grid ? getComputedStyle(grid).display : null,
                carouselDisplay: carousel ? getComputedStyle(carousel).display : null,

                images: document.querySelectorAll('.pdp__media-img').length,
                gridItems: document.querySelectorAll('.pdp__media-grid-item').length,
                carouselSlides: document.querySelectorAll('.pdp__media-carousel-slide').length,

                dotsMobile: document.querySelectorAll('.pdp__media-dots:not(.pdp__media-dots--desktop) .pdp__media-dot').length,
                dotsDesktop: document.querySelectorAll('.pdp__media-dots--desktop .pdp__media-dot').length,
                counters: document.querySelectorAll('[data-carousel-counter]').length,
                thumbsDesktop: document.querySelectorAll('.pdp__media-thumbs--desktop .pdp__media-thumb').length,
                arrows: document.querySelectorAll('.pdp__media-arrow').length,

                zoomDialog: !!document.querySelector('[data-zoom-dialog]'),
                zoomSlides: document.querySelectorAll('.pdp__zoom-slide').length,
                zoomThumbs: document.querySelectorAll('.pdp__zoom-thumb').length,
                zoomable: document.querySelectorAll('[data-zoom]').length,

                hasHint: g.classList.contains('pdp__gallery--hint'),
                hasCarouselOnly: g.classList.contains('pdp__gallery--carousel-only'),
                hasConstrain: g.classList.contains('pdp__gallery--constrain'),
                hasFirstFull: !!document.querySelector('.pdp__media-grid--first-full'),

                cssThumbWidth: getComputedStyle(g).getPropertyValue('--thumb-width').trim(),
                cssThumbRadius: getComputedStyle(g).getPropertyValue('--thumb-radius').trim(),
                cssMediaRadius: getComputedStyle(g).getPropertyValue('--media-radius').trim(),
                cssMediaFit: getComputedStyle(g).getPropertyValue('--media-fit').trim(),
                cssGridCols: getComputedStyle(g).getPropertyValue('--grid-cols').trim(),

                liquidError: document.body.innerHTML.includes('Liquid error'),
                uploadError: document.body.innerHTML.includes('Upload Errors'),
            });
        })()
    """)
    if raw is None:
        return {"error": "null response"}
    return json.loads(raw)


# ---------- Test Cases ----------

TEST_CASES = [
    {
        "name": "Default: Grid 2col + Desktop Thumbnails",
        "settings": {
            "gallery_layout": "grid",
            "grid_columns": "2",
            "desktop_pagination": "thumbnails",
            "mobile_pagination": "dots",
            "enable_zoom": True,
        },
        "assertions": {
            "gridDisplay": "grid",
            "carouselDisplay": "none",
            "hasCarouselOnly": False,
            "hasHint": False,
            "liquidError": False,
            "uploadError": False,
            "zoomDialog": True,
        },
        "min_checks": {
            "images": 1,
            "thumbsDesktop": 1,
            "dotsMobile": 1,
            "zoomSlides": 1,
        }
    },
    {
        "name": "Carousel + Counter + Hint",
        "settings": {
            "gallery_layout": "carousel",
            "desktop_pagination": "counter",
            "mobile_pagination": "hint",
            "enable_zoom": True,
        },
        "assertions": {
            "gridDisplay": "none",
            "carouselDisplay": "block",
            "hasCarouselOnly": True,
            "hasHint": True,
            "liquidError": False,
        },
        "min_checks": {
            "counters": 1,
        },
        "zero_checks": ["thumbsDesktop", "dotsDesktop"],
    },
    {
        "name": "Grid 2col + First Full + Desktop Dots",
        "settings": {
            "gallery_layout": "grid",
            "grid_columns": "2",
            "first_image_full": True,
            "desktop_pagination": "dots",
            "mobile_pagination": "dots",
            "thumbnail_width": 52,
            "thumbnail_radius": 8,
            "enable_zoom": True,
        },
        "assertions": {
            "gridDisplay": "grid",
            "hasFirstFull": True,
            "cssThumbWidth": "52px",
            "cssThumbRadius": "8px",
            "liquidError": False,
        },
        "min_checks": {
            "dotsDesktop": 1,
        },
        "zero_checks": ["thumbsDesktop"],
    },
    {
        "name": "No Zoom + No Pagination + 1col + Cover + 12px Radius",
        "settings": {
            "gallery_layout": "grid",
            "grid_columns": "1",
            "desktop_pagination": "none",
            "mobile_pagination": "none",
            "enable_zoom": False,
            "media_fit": "cover",
            "media_radius": 12,
        },
        "assertions": {
            "zoomDialog": False,
            "cssMediaRadius": "12px",
            "cssMediaFit": "cover",
            "cssGridCols": "1",
            "liquidError": False,
        },
        "zero_checks": ["zoomable", "dotsMobile", "dotsDesktop", "thumbsDesktop", "counters"],
    },
    {
        "name": "Grid 1col + Thumbnails + Constrain + Contain",
        "settings": {
            "gallery_layout": "grid",
            "grid_columns": "1",
            "desktop_pagination": "thumbnails",
            "mobile_pagination": "counter",
            "constrain_to_screen": True,
            "media_fit": "contain",
            "enable_zoom": True,
        },
        "assertions": {
            "gridDisplay": "grid",
            "hasConstrain": True,
            "cssMediaFit": "contain",
            "liquidError": False,
        },
        "min_checks": {
            "thumbsDesktop": 1,
            "counters": 1,
            "zoomSlides": 1,
        },
    },
]


# ---------- Runner ----------

async def run_tests(cdp_port, base_url, product_path):
    import urllib.request
    try:
        pages = json.loads(urllib.request.urlopen(f"http://localhost:{cdp_port}/json/list").read())
    except Exception as e:
        print(f"FAIL: Cannot connect to Chrome CDP on port {cdp_port}: {e}")
        return False

    ws_url = pages[0]["webSocketDebuggerUrl"]

    try:
        import websockets
    except ImportError:
        print("FAIL: pip install websockets")
        return False

    # Backup product.json
    backup = read_product_json()
    product_url = base_url + product_path

    passed = 0
    failed = 0
    total = len(TEST_CASES)

    async with websockets.connect(ws_url, max_size=5 * 1024 * 1024) as ws:
        for i, tc in enumerate(TEST_CASES):
            name = tc["name"]
            print(f"\n[{i+1}/{total}] {name}")

            # Apply settings
            set_gallery_settings(tc["settings"])
            time.sleep(WAIT_AFTER_JSON_CHANGE)

            # Navigate
            await navigate_and_wait(ws, product_url)

            # Get state
            state = await get_gallery_state(ws)

            if "error" in state:
                print(f"  FAIL: {state['error']}")
                failed += 1
                continue

            # Run assertions
            test_passed = True
            errors = []

            # Exact match assertions
            for key, expected in tc.get("assertions", {}).items():
                actual = state.get(key)
                if actual != expected:
                    errors.append(f"    {key}: expected {expected}, got {actual}")
                    test_passed = False

            # Minimum count checks
            for key, min_val in tc.get("min_checks", {}).items():
                actual = state.get(key, 0)
                if actual < min_val:
                    errors.append(f"    {key}: expected >= {min_val}, got {actual}")
                    test_passed = False

            # Zero checks
            for key in tc.get("zero_checks", []):
                actual = state.get(key, 0)
                if actual != 0:
                    errors.append(f"    {key}: expected 0, got {actual}")
                    test_passed = False

            if test_passed:
                print(f"  PASS")
                passed += 1
            else:
                print(f"  FAIL:")
                for e in errors:
                    print(e)
                failed += 1

    # Restore product.json
    write_product_json(backup)

    print(f"\n{'='*40}")
    print(f"Results: {passed}/{total} passed, {failed} failed")
    return failed == 0


def main():
    parser = argparse.ArgumentParser(description="Product Gallery CDP Tests")
    parser.add_argument("--cdp-port", type=int, default=CDP_PORT)
    parser.add_argument("--base-url", default=BASE_URL)
    parser.add_argument("--product-url", default=PRODUCT_PATH)
    args = parser.parse_args()

    success = asyncio.run(run_tests(args.cdp_port, args.base_url, args.product_url))
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
