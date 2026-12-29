/**
 * Tynkr Tools & Co — Checkout Wiring
 * ===================================
 * Reads window.CHECKOUT_CONFIG and wires every [data-checkout] element on the page.
 *
 * MARKUP CONTRACT
 * ---------------
 * <a data-checkout="ultimate-budget-bundle"
 *    href="https://www.etsy.com/listing/4482518408/..."  <-- Etsy fallback baked in
 *    target="_blank"
 *    rel="noopener">
 *   ...content...
 *   <span data-cta-label>Get the Bundle on Etsy ↗</span>  <-- optional dynamic label slot
 * </a>
 *
 * Optional override attributes on the element:
 *   data-cta-label-live    — label text to use when the checkout is live (defaults: "Buy Now")
 *
 * Optional parent wrapper:
 *   <section data-lite-section>...</section>
 *   Hides the whole section if all child [data-checkout] elements are hidden lite items.
 *
 * STATE LOGIC
 * -----------
 *   GUMROAD:      config.gumroad is set      -> link to the Gumroad product page, new tab
 *   PENDING-PAID: no live URL, config.etsy exists  -> leave HTML href alone
 *   PENDING-LITE: no live URL, no config.etsy      -> hide the element
 *
 * Pages without JS still work for paid items because the Etsy fallback is in static HTML.
 * Lite buttons are hidden by default in CSS to prevent flash-of-unavailable-button (FOUC).
 */

(function () {
  "use strict";

  function init() {
    var config = window.CHECKOUT_CONFIG;
    if (!config) {
      console.warn("[checkout] CHECKOUT_CONFIG not loaded — buy buttons will use static HTML hrefs only");
      // Still need to reveal lite-pending buttons that turned out not to need hiding
      return;
    }

    var elements = document.querySelectorAll("[data-checkout]");

    elements.forEach(function (el) {
      var key = el.getAttribute("data-checkout");
      var product = config[key];

      if (!product) {
        console.warn('[checkout] No config entry for key="' + key + '"');
        hideElement(el);
        return;
      }

      var gumroadLive = !!product.gumroad;
      var hasEtsy = !!product.etsy;
      var isFree = product.price === 0;

      if (gumroadLive) {
        // Gumroad: the product page is the checkout (paid and $0+ Lite alike).
        wireGumroad(el, product, isFree);
      } else if (hasEtsy) {
        // PENDING-paid: HTML href is already the Etsy URL, just confirm & reveal
        revealElement(el);
      } else {
        // PENDING-lite: hide the button (and its [data-lite-section] ancestor if any)
        hideElement(el);
      }
    });

    manageLiteSections();
  }

  function wireGumroad(el, product, isFree) {
    // Plain link to the Gumroad product page in a new tab, so the site tab stays
    // open behind it. No ?embed=1, no overlay script. gumroad_click (ga4-events.js)
    // and add_to_cart (below) both fire on the click.
    el.setAttribute("href", product.gumroad);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");

    var liveLabel = el.getAttribute("data-cta-label-live") || (isFree ? "Get It Free" : "Buy Now");
    setLabel(el, liveLabel);

    revealElement(el);
  }

  function setLabel(el, text) {
    var slot = el.querySelector("[data-cta-label]");
    if (slot) {
      slot.textContent = text;
    }
    // If no slot, the static HTML label remains. Caller can choose to use slots or not.
  }

  function hideElement(el) {
    el.style.display = "none";
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("data-checkout-state", "hidden");
  }

  function revealElement(el) {
    el.style.removeProperty("display");
    el.removeAttribute("aria-hidden");
    el.setAttribute("data-checkout-state", "visible");
  }

  function manageLiteSections() {
    // [data-lite-section] wrappers default to style="display:none" in HTML so they
    // don't flash before JS runs. If any [data-checkout] inside becomes visible
    // (meaning that lite product is live), un-hide the wrapper. If none
    // are visible, leave the wrapper hidden.
    var sections = document.querySelectorAll("[data-lite-section]");
    sections.forEach(function (section) {
      var visibleButtons = section.querySelectorAll(
        '[data-checkout][data-checkout-state="visible"]'
      );
      if (visibleButtons.length > 0) {
        section.style.removeProperty("display");
      } else {
        section.style.display = "none";
      }
    });
  }

  // GA4 add_to_cart event delegation for [data-checkout] Tynkr buttons.
  // Fires when a user clicks a buy button on a Tynkr product page (paid or lite).
  // Reads name/price/category from window.CHECKOUT_CONFIG keyed by data-checkout="<key>".
  // For Gumroad buttons this is the last on-site funnel step (Gumroad's checkout
  // and purchase happen off-site); ga4-events.js adds a gumroad_click outbound
  // event on the same click.
  //
  // NOTE: config.category is set per-SKU in checkout-config.js; the
  // "Notion Template" literal below is only a fallback for entries without one.
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-checkout]");
    if (!btn) return;
    if (typeof gtag !== "function") return;
    var key = btn.getAttribute("data-checkout");
    var config = window.CHECKOUT_CONFIG && window.CHECKOUT_CONFIG[key];
    if (!config) return;
    var slug = window.location.pathname.split("/").pop().replace(".html", "");
    var price = parseFloat(config.price || "0");
    try {
      gtag("event", "add_to_cart", {
        currency: "USD",
        value: price,
        items: [{
          item_id: slug,
          item_name: config.name || "unknown",
          item_category: config.category || "Notion Template",
          price: price,
          quantity: 1
        }]
      });
    } catch (err) {}
  });

  // Run on DOMContentLoaded, or immediately if DOM already parsed
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
