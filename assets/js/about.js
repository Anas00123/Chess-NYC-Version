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