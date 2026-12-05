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
 *   LS LIVE:      config.ls is a real URL    -> overlay checkout via lemon.js, on this domain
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
    var needsLemonScript = false;

    elements.forEach(function (el) {
      var key = el.getAttribute("data-checkout");
      var product = config[key];

      if (!product) {
        console.warn('[checkout] No config entry for key="' + key + '"');
        hideElement(el);
        return;
      }

      var gumroadLive = !!product.gumroad;
      var lsLive = product.ls && product.ls !== "PENDING";
      var hasEtsy = !!product.etsy;
      var isFree = product.price === 0;

      if (gumroadLive) {
        // Gumroad: the product page is the checkout (paid and $0+ Lite alike).
        wireGumroad(el, product, isFree);
      } else if (lsLive && isFree) {
        // Free / lead-magnet items: skip the lemon.js overlay entirely and open
        // the LS hosted checkout in a new tab. The overlay path adds a "Confirm
        // Checkout" pre-modal for $0 SKUs that then top-level-redirects to LS
        // anyway, with a broken close affordance — net negative UX. The hosted
        // checkout page is clean (split-screen email capture) and keeps the
        // customer's builtbyjoshstudio.com tab open behind the new tab.
        wireDirectLink(el, product);
      } else if (lsLive) {
        // Paid items: native LS overlay on builtbyjoshstudio.com
        wireLemonSqueezy(el, product);
        needsLemonScript = true;
      } else if (hasEtsy) {
        // PENDING-paid: HTML href is already the Etsy URL, just confirm & reveal
        revealElement(el);
      } else {
        // PENDING-lite: hide the button (and its [data-lite-section] ancestor if any)
        hideElement(el);
      }
    });

    if (needsLemonScript) {
      loadLemonScript();
    }

    manageLiteSections();
  }

  function wireLemonSqueezy(el, product) {
    el.setAttribute("href", product.ls);
    el.setAttribute("target", "_self");
    el.removeAttribute("rel");
    el.classList.add("lemonsqueezy-button");

    var liveLabel = el.getAttribute("data-cta-label-live") || "Buy Now";
    setLabel(el, liveLabel);

    revealElement(el);
  }

  function wireGumroad(el, product, isFree) {
    // Plain link to the Gumroad product page in a new tab, so the site tab stays
    // open behind it. No ?embed=1, no overlay script. gumroad_click (ga4-events.js)
    // and add_to_cart (below) both fire on the click.
    el.setAttribute("href", product.gumroad);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
    el.classList.remove("lemonsqueezy-button");

    var liveLabel = el.getAttribute("data-cta-label-live") || (isFree ? "Get It Free" : "Buy Now");
    setLabel(el, liveLabel);

    revealElement(el);
  }

  function wireDirectLink(el, product) {
    // Strip ?embed=1 so the user gets the full LS hosted checkout (split-screen
    // email-capture layout), not the embed-mode variant.
    var url = product.ls.replace(/\?embed=1$/, "");
    el.setAttribute("href", url);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
    // DO NOT add lemonsqueezy-button class — bypassing lemon.js overlay on purpose.
    el.classList.remove("lemonsqueezy-button");

    var liveLabel = el.getAttribute("data-cta-label-live") || "Get It Free";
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
    // (meaning that lite product went live on LS), un-hide the wrapper. If none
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

  function loadLemonScript() {
    // Canonical URL is assets.lemonsqueezy.com/lemon.js
    // (app.lemonsqueezy.com/js/lemon.js 301-redirects, which some browsers/CSPs
    // refuse to follow for <script> tags — caused silent overlay failures.)
    if (document.querySelector('script[src*="lemonsqueezy.com"][src*="lemon.js"]')) return;
    var s = document.createElement("script");
    s.src = "https://assets.lemonsqueezy.com/lemon.js";
    s.defer = true;
    s.onload = function () {
      // LemonSqueezy.Setup({ eventHandler }) is wired up site-wide in
      // /js/ga4-events.js, which polls for SDK readiness and registers the
      // handler once. Calling Setup again here would double-wire it on the
      // Tynkr product pages. We only need Refresh() here — that's what scans
      // the DOM for [data-checkout] / .lemonsqueezy-button elements and
      // attaches the overlay click interception (distinct from Setup).
      if (window.LemonSqueezy) {
        try {
          if (typeof window.LemonSqueezy.Refresh === "function") {
            window.LemonSqueezy.Refresh();
          }
        } catch (err) {
          console.warn("[checkout] LemonSqueezy.Refresh() failed:", err);
        }
      }
    };
    document.head.appendChild(s);
  }

  // GA4 add_to_cart event delegation for [data-checkout] Tynkr buttons.
  // Mirrors the equivalent listener in /js/ls-checkout-btn.js for Collection-
  // page .ls-checkout-btn buttons. Fires when a user clicks a buy button on
  // a Tynkr product page (paid or lite). Reads name/price/category from
  // window.CHECKOUT_CONFIG keyed by data-checkout="<key>". For Gumroad buttons
  // this is the last on-site funnel step (Gumroad's checkout and purchase happen
  // off-site); ga4-events.js adds a gumroad_click outbound event on the same click.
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
