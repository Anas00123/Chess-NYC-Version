// camps.js — swaps the camps video thumbnail for a live YouTube embed
// when the play button is clicked.

document.addEventListener('DOMContentLoaded', function () {
  var trigger = document.querySelector('.video-thumb-btn[data-video]');
  if (!trigger) return;

  trigger.addEventListener('click', function () {
    var videoUrl = trigger.getAttribute('data-video');
    var wrapper = trigger.parentElement;

    var video = document.createElement('video');
    video.src = videoUrl;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.className = 'w-100 h-100';

    wrapper.innerHTML = '';
    wrapper.appendChild(video);
    video.play();
  });
});