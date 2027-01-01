/**
 * Inline gtag.js setup. The library is requested after the page has loaded, or on the first
 * interaction; calls made before that wait in dataLayer.
 *
 * gtag.js counts one page by itself: the one on screen when it arrives. The router then changes
 * pages without a full load, which it does not notice, so the other views are sent from here:
 * before it arrives, the page being left; afterwards, the page being opened.
 * Goes after <title>, which it reads.
 */
export function googleAnalyticsScript(id: string): string {
  return `window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${id}');
  (function(){
    var started = false, arrived = false;
    function load(){
      if (started) return;
      started = true;
      var s = document.createElement('script');
      s.async = true;
      s.onload = function(){ arrived = true; };
      s.src = 'https://www.googletagmanager.com/gtag/js?id=${id}';
      document.head.appendChild(s);
    }
    function describe(referrer){
      return { page_location: location.href, page_title: document.title, page_referrer: referrer };
    }
    function path(){ return location.pathname + location.search; }
    var shown = path(), current = describe(document.referrer);
    document.addEventListener('nav', function(){
      if (path() === shown) return;
      var left = current;
      shown = path();
      current = describe(left.page_location);
      gtag('event', 'page_view', arrived ? current : left);
    });
    ['pointerdown','keydown','scroll'].forEach(function(e){
      addEventListener(e, load, { once: true, passive: true });
    });
    addEventListener('load', function(){
      if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 2000 });
      else setTimeout(load, 200);
    });
  })();`
}
