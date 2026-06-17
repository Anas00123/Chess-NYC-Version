// videos.js — lazy-loads the YouTube embeds on the Videos page.
// Each iframe ships with a data-src instead of src so nothing hits
// YouTube's servers until the card scrolls near the viewport.

document.addEventListener('DOMContentLoaded', function () {
  var lazyVideos = document.querySelectorAll('.lazy-video');

  if (!lazyVideos.length) return;

  // Fallback for older browsers without IntersectionObserver support:
  // just load everything immediately.
  if (!('IntersectionObserver' in window)) {
    lazyVideos.forEach(function (iframe) {
      iframe.src = iframe.dataset.src;
    });
    return;
  }

  var observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;

      var iframe = entry.target;
      iframe.src = iframe.dataset.src;
      obs.unobserve(iframe);
    });
  }, { rootMargin: '200px 0px' });

  lazyVideos.forEach(function (iframe) {
    observer.observe(iframe);
  });
});