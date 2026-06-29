document.addEventListener('DOMContentLoaded', function () {
  var trigger = document.querySelector('.video-thumb-btn[data-video]');
  if (!trigger) return;

  var lightbox = null;

  function onKeydown(e) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'Tab' && lightbox) trapFocus(e);
  }

  function trapFocus(e) {
    var focusable = lightbox.querySelectorAll('button, [href], video, [tabindex]:not([tabindex="-1"])');
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    var video = lightbox.querySelector('video');
    if (video) video.pause();
    lightbox.classList.remove('is-open');
    document.body.classList.remove('nav-open-lock');
    document.removeEventListener('keydown', onKeydown);
    setTimeout(function () { if (lightbox) { lightbox.remove(); lightbox = null; } }, 280);
    trigger.focus();
  }

  function openLightbox(videoUrl) {
    lightbox = document.createElement('div');
    lightbox.className = 'camps-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Camp highlights video');

    lightbox.innerHTML = [
      '<div class="clb-inner">',

        '<div class="clb-header">',
          '<div class="clb-brand">',
            '<div class="clb-brand-icon">♟</div>',
            '<div>',
              '<span class="clb-brand-name">Chess NYC™</span>',
              '<span class="clb-brand-sub">Village Chess @ SoHo</span>',
            '</div>',
          '</div>',
          '<button class="clb-close" type="button" aria-label="Close video">×</button>',
        '</div>',

        '<div class="clb-video-wrap">',
          '<video class="clb-video" src="' + videoUrl + '" controls playsinline preload="auto"></video>',
          '<div class="clb-progress-track"><div class="clb-progress-bar"></div></div>',
        '</div>',

        '<div class="clb-footer">',
          '<div class="clb-footer-info">',
            '<p class="clb-footer-title">Camp Highlights — Village Chess @ SoHo</p>',
            '<p class="clb-footer-sub">Chess NYC™ · Fun &amp; Training Camps</p>',
          '</div>',
          '<div class="clb-footer-actions">',
            '<a href="/product/fun-training-camps.html" class="clb-footer-btn clb-footer-btn--gold">Register Now</a>',
            '<a href="/camps/in-person-camps.html" class="clb-footer-btn">View Camps</a>',
          '</div>',
        '</div>',

      '</div>'
    ].join('');

    document.body.appendChild(lightbox);
    document.body.classList.add('nav-open-lock');

    var closeBtn = lightbox.querySelector('.clb-close');
    var video    = lightbox.querySelector('.clb-video');
    var progBar  = lightbox.querySelector('.clb-progress-bar');

    requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
      video.play().catch(function(){});
    });

    video.addEventListener('timeupdate', function () {
      if (video.duration) {
        progBar.style.width = (video.currentTime / video.duration * 100) + '%';
      }
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', onKeydown);
    closeBtn.focus();
  }

  trigger.addEventListener('click', function () {
    openLightbox(trigger.getAttribute('data-video'));
  });
});