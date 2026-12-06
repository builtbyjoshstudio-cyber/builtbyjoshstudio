/**
 * Tynkr Tools & Co — Checkout Configuration
 * ==========================================
 * Single source of truth for all product checkout URLs across the site.
 *
 * HOW THIS WORKS
 * --------------
 * Every buy button on the site uses `data-checkout="<key>"` instead of a hardcoded href.
 * /js/checkout.js reads that attribute, looks up this config, and wires the button:
 *   - If `gumroad` is set        -> links to the Gumroad product page (new tab)
 *   - Else if `ls` is a real URL -> Lemon Squeezy (overlay for paid, hosted page for $0)
 *   - Else if `etsy` exists      -> leaves the static Etsy href (paid items only)
 *   - Otherwise                  -> hides the button (lite items, not yet released)
 *
 * GUMROAD SETUP (since 2026-12; Lemon Squeezy shuts down 2027-03-31)
 * ------------------------------------------------------------------
 * Store URL:       https://tynkrtoolsco.gumroad.com/
 * Product URL:     https://tynkrtoolsco.gumroad.com/l/<slug>
 *                  The product page IS the checkout. Do not add ?embed=1.
 *                  (Optional: ?wanted=true skips straight to Gumroad's checkout.)
 * Lite pricing:    $0+ pay-what-you-want; the buyer enters $0 and an email.
 * Upgrade code:    never published on the site or in this file (Josh's rule, 2026-08-19).
 *                  The code ships inside the Lite downloads.
 * Etsy:            `etsy` = the shop's Etsy share link (tynkrtoolsandco.etsy.com/listing/...),
 *                  shown as the "Or buy on Etsy" sidebar button and used as the no-JS fallback.
 * Tracking:        /js/ga4-events.js sends `gumroad_click` for every gumroad.com link;
 *                  the add_to_cart listener in /js/checkout.js still fires for these buttons.
 *
 * The zodiac collection bundles are NOT in this file: they use /js/ls-checkout-btn.js
 * and stay on Lemon Squeezy until they move.
 *
 * NEVER hardcode a checkout URL outside this file. Every change goes through here.
 */

window.CHECKOUT_CONFIG = {

  // ============================================================
  // PAID PRODUCTS (9) — Gumroad product pages
  // ============================================================

  "ultimate-budget-bundle": {
    name: "Ultimate Budget Workbook — Excel + Google Sheets Bundle",
    price: 22.99,
    category: "Spreadsheet",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/rpwqju",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4482518408/budget-spreadsheet-bundle-excel-google"
  },

  "home-buying-bundle": {
    name: "Home Buying & Mortgage Workbook — Excel + Google Sheets Bundle",
    price: 22.99,
    category: "Spreadsheet",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/czgexu",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4485295506/home-buying-spreadsheet-bundle-excel"
  },

  "creator-business-os": {
    name: "Creator Business OS",
    price: 19.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/creatorbusinessos",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4480399869/notion-crm-template-for-creators-o"
  },

  "creator-content-os": {
    name: "Creator Content OS",
    price: 19.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/creatorcontentos",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4480397323/notion-content-planner-for-creators-o"
  },

  "creator-finance-os": {
    name: "Creator Finance OS",
    price: 19.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/creatorfinanceos",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4480393057/notion-finance-tracker-for-creators-o"
  },

  "creator-launch-os": {
    name: "Creator Launch OS",
    price: 19.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/creatorlaunchos",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4480408446/notion-launch-planner-for-creators-o"
  },

  "creator-product-os": {
    name: "Creator Product OS",
    price: 19.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/yopmrx",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4480423266/notion-product-manager-for-creators-o"
  },

  "creator-os-full-stack": {
    name: "Creator OS Full Stack Bundle",
    price: 68.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/ttpyrm",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4480755182/notion-creator-bundle-5-templates-o"
  },

  "home-buying-os": {
    name: "Home Buying OS",
    price: 19.99,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/homebuyingos",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4631700169/home-buying-notion-template-first-time"
  },

  // ============================================================
  // LITE PRODUCTS (9) — $0+ pay-what-you-want on Gumroad (email-gated)
  // ============================================================

  "ultimate-budget-lite": {
    name: "Ultimate Budget Workbook — Free Lite Version",
    price: 0,
    category: "Spreadsheet",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/zuozdb",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496212821/budget-spreadsheet-starter-o-excel"
  },

  "home-buying-lite": {
    name: "Home Buying & Mortgage Workbook — Free Lite Version",
    price: 0,
    category: "Spreadsheet",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/fmswoa",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496213903/first-time-home-buyer-budget-calculator"
  },

  "creator-business-os-lite": {
    name: "Creator Business OS — Free Lite Version",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/wjyxzi",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496202709/notion-crm-starter-template-o-creator"
  },

  "creator-content-os-lite": {
    name: "Creator Content OS — Free Lite Version",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/zfpxzm",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496212700/notion-content-planner-starter-o-creator"
  },

  "creator-finance-os-lite": {
    name: "Creator Finance OS — Free Lite Version",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/epwlrm",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496211176/notion-content-planner-starter-o-creator"
  },

  "creator-launch-os-lite": {
    name: "Creator Launch OS — Free Lite Version",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/tamuro",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496213562/notion-launch-planner-starter-o-creator"
  },

  "creator-product-os-lite": {
    name: "Creator Product OS — Free Lite Version",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/qnwfkk",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4496217172/notion-product-manager-starter-o-creator"
  },

  "creator-os-full-stack-lite": {
    name: "Creator OS Full Stack — Free Lite Sampler",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/kaoec"
  },

  "home-buying-os-lite": {
    name: "Home Buying OS — Free Lite Version",
    price: 0,
    category: "Notion Template",
    gumroad: "https://tynkrtoolsco.gumroad.com/l/homebuyingoslite",
    etsy: "https://tynkrtoolsandco.etsy.com/listing/4631700195/home-buying-notion-template-lite-first"
  }

};
