// camps.js — opens the camps video as a fullscreen lightbox overlay
// when the play button is clicked.

document.addEventListener('DOMContentLoaded', function () {
  var trigger = document.querySelector('.video-thumb-btn[data-video]');
  if (!trigger) return;

  var lightbox = null;

  function onKeydown(e) {
    if (e.key === 'Escape') closeLightbox();
  }

  function closeLightbox() {
    if (!lightbox) return;
    var video = lightbox.querySelector('video');
    if (video) video.pause();
    document.body.classList.remove('nav-open-lock');
    document.removeEventListener('keydown', onKeydown);
    lightbox.remove();
    lightbox = null;
  }

  function openLightbox(videoUrl) {
    lightbox = document.createElement('div');
    lightbox.className = 'camps-lightbox';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'camps-lightbox-close';
    closeBtn.setAttribute('aria-label', 'Close video');
    closeBtn.innerHTML = '&times;';

    var video = document.createElement('video');
    video.src = videoUrl;
    video.className = 'camps-lightbox-video';
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;

    lightbox.appendChild(closeBtn);
    lightbox.appendChild(video);
    document.body.appendChild(lightbox);
    document.body.classList.add('nav-open-lock');

    requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', onKeydown);

    video.play();
  }

  trigger.addEventListener('click', function () {
    openLightbox(trigger.getAttribute('data-video'));
  });
});