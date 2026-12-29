// GA4 event listeners for builtbyjoshstudio.com
// Loaded as a separate shared block; does not modify the existing gtag init snippet.

(function () {
  'use strict';

  // -- 1. Etsy outbound clicks ------------------------------------------------
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a');
    if (!link || !link.href) return;
    if (link.href.indexOf('etsy.com') === -1) return;
    if (typeof gtag === 'function') {
      gtag('event', 'etsy_click', {
        link_url: link.href,
        link_domain: 'etsy.com',
        link_text: (link.innerText || '').trim().substring(0, 100),
        outbound: true,
        transport_type: 'beacon'
      });
    }
  });

  // -- 1b. Redbubble outbound clicks (same pattern; RB's own GA hookup is dead
  //        Universal Analytics, so our side of the funnel is the measurable side)
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a');
    if (!link || !link.href) return;
    if (link.href.indexOf('redbubble.com') === -1) return;
    if (typeof gtag === 'function') {
      gtag('event', 'redbubble_click', {
        link_url: link.href,
        link_domain: 'redbubble.com',
        link_text: (link.innerText || '').trim().substring(0, 100),
        outbound: true,
        transport_type: 'beacon'
      });
    }
  });

  // -- 1c. YouTube outbound clicks (same pattern). The kitchen-videos page sends
  //        people to YouTube from several places per video -- the chapter deep-links,
  //        the real-time/uncut button, and "Watch on YouTube" -- so record which one
  //        was used and which video it pointed at.
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a');
    if (!link || !link.href) return;
    if (link.href.indexOf('youtube.com') === -1 && link.href.indexOf('youtu.be') === -1) return;
    if (typeof gtag !== 'function') return;
    const m = link.href.match(/(?:v=|youtu\.be\/)([\w-]{11})/);
    const t = link.href.match(/[?&]t=(\d+)s/);
    gtag('event', 'youtube_click', {
      link_url: link.href,
      video_id: m ? m[1] : '',
      start_seconds: t ? parseInt(t[1], 10) : 0,
      link_kind: link.closest('.vid-chapters') ? 'chapter' : 'button',
      link_text: (link.innerText || '').trim().substring(0, 100),
      outbound: true,
      transport_type: 'beacon'
    });
  });

  // -- 1d. Gumroad outbound clicks. Tynkr templates, workbooks, Lites and the
  //        Guided Series PDFs check out on Gumroad's own product pages, so this
  //        click is the last step GA4 can see; Gumroad's dashboard covers the
  //        views and sales after it. product_slug is the /l/<slug> part of the
  //        URL; value/item_name come from CHECKOUT_CONFIG when the link is a
  //        [data-checkout] button (the planner PDF links have no config entry).
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a');
    if (!link || !link.href) return;
    if (link.href.indexOf('gumroad.com') === -1) return;
    if (typeof gtag !== 'function') return;
    const m = link.href.match(/gumroad\.com\/l\/([\w-]+)/);
    const key = link.getAttribute('data-checkout');
    const config = key && window.CHECKOUT_CONFIG && window.CHECKOUT_CONFIG[key];
    gtag('event', 'gumroad_click', {
      link_url: link.href,
      link_domain: 'gumroad.com',
      product_slug: m ? m[1] : '',
      item_name: config ? config.name : '',
      value: config ? (parseFloat(config.price) || 0) : 0,
      currency: 'USD',
      source_page: window.location.pathname,
      link_text: (link.innerText || '').trim().substring(0, 100),
      outbound: true,
      transport_type: 'beacon'
    });
  });
})();
