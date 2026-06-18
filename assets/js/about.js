// about-us js
// Replace the thumbnail with a real YouTube embed on click
// Video: "Chess NYC representing on Good Day NY" - https://www.youtube.com/watch?v=eWQdQ--qa54

function initDirectorVideo() {
  var btn = document.getElementById('videoPlayBtn');
  var wrap = document.getElementById('directorVideoWrap');
  var videoId = 'eWQdQ--qa54';

  if (!btn || !wrap) {
    console.warn('[about-us.js] videoPlayBtn or directorVideoWrap not found in DOM.');
    return;
  }

  btn.addEventListener('click', function (e) {
    e.preventDefault();

    var iframe = document.createElement('iframe');
    iframe.setAttribute('src', 'https://www.youtube.com/embed/' + videoId + '?autoplay=1&rel=0');
    iframe.setAttribute('title', 'Chess NYC representing on Good Day NY');
    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute(
      'allow',
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
    );
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.setAttribute('allowfullscreen', 'true');
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = '0';

    var ratioDiv = document.createElement('div');
    ratioDiv.className = 'ratio ratio-16x9';
    ratioDiv.appendChild(iframe);

    wrap.innerHTML = '';
    wrap.appendChild(ratioDiv);
  });
}

// Run now if DOM is already parsed (script loaded at end of body without defer),
// otherwise wait for DOMContentLoaded (covers the case where this script
// itself is given a defer/async attribute or moved into <head> later).
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDirectorVideo);
} else {
  initDirectorVideo();
}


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


 // Swap main image when a thumbnail is clicked
  document.querySelectorAll('.donation-thumb').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      document.querySelectorAll('.donation-thumb').forEach(function (t) { t.classList.remove('active'); });
      thumb.classList.add('active');
      document.getElementById('donationMainImg').src = thumb.getAttribute('data-img');
    });
  });

  // Quantity stepper
  var qtyInput = document.getElementById('qtyInput');
  document.getElementById('qtyDecrease').addEventListener('click', function () {
    var val = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
    qtyInput.value = val;
  });
  document.getElementById('qtyIncrease').addEventListener('click', function () {
    var val = (parseInt(qtyInput.value, 10) || 1) + 1;
    qtyInput.value = val;
  });