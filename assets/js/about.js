document.addEventListener("DOMContentLoaded", function () {

    /*====================================================
      1. SCROLL REVEAL (ABOUT PAGE)
    ====================================================*/

    const revealItems = document.querySelectorAll(
        ".ab-reveal, .ab-reveal-left, .ab-reveal-right"
    );

    if (revealItems.length) {

        if ("IntersectionObserver" in window) {

            const revealObserver = new IntersectionObserver((entries, observer) => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);

                });

            }, {
                threshold: 0.1,
                rootMargin: "0px 0px -40px 0px"
            });

            revealItems.forEach(item => revealObserver.observe(item));

        } else {

            revealItems.forEach(item => item.classList.add("is-visible"));

        }
    }

    /*====================================================
      2. COUNTER (ABOUT PAGE)
    ====================================================*/

    const counters = document.querySelectorAll(".ab-stat-number[data-count]");

    if (counters.length) {

        counters.forEach(counter => {

            const target = parseInt(counter.dataset.count);
            const suffix = counter.dataset.suffix || "";

            const observer = new IntersectionObserver((entries, obs) => {

                if (!entries[0].isIntersecting) return;

                obs.disconnect();

                let current = 0;
                const steps = 50;
                const increment = target / steps;

                const timer = setInterval(() => {

                    current += increment;

                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }

                    counter.textContent = Math.floor(current) + suffix;

                }, 20);

            }, {
                threshold: 0.6
            });

            observer.observe(counter);

        });

    }

    /*====================================================
      3. ABOUT PAGE VIDEO
    ====================================================*/

    const playBtn = document.getElementById("videoPlayBtn");
    const videoWrap = document.getElementById("directorVideoWrap");

    if (playBtn && videoWrap) {

        playBtn.addEventListener("click", function () {

            videoWrap.innerHTML = `
                <div class="ratio ratio-16x9">
                    <iframe
                        src="https://www.youtube.com/embed/eWQdQ--qa54?autoplay=1&rel=0"
                        title="Chess NYC Video"
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowfullscreen>
                    </iframe>
                </div>
            `;

        });

    }

    /*====================================================
      4. VIDEOS PAGE (LAZY LOAD)
    ====================================================*/

    const lazyVideos = document.querySelectorAll(".lazy-video");

    if (lazyVideos.length) {

        if (!("IntersectionObserver" in window)) {

            lazyVideos.forEach(video => {
                video.src = video.dataset.src;
            });

        } else {

            const videoObserver = new IntersectionObserver((entries, observer) => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    const iframe = entry.target;

                    iframe.src = iframe.dataset.src;

                    observer.unobserve(iframe);

                });

            }, {
                rootMargin: "200px"
            });

            lazyVideos.forEach(video => videoObserver.observe(video));

        }

    }

    /*====================================================
      5. DONATION IMAGE GALLERY
    ====================================================*/

    const donationImage = document.getElementById("donationMainImg");
    const thumbnails = document.querySelectorAll(".donation-thumb");

    if (donationImage && thumbnails.length) {

        thumbnails.forEach(thumb => {

            thumb.addEventListener("click", function () {

                thumbnails.forEach(t => t.classList.remove("active"));

                this.classList.add("active");

                donationImage.src = this.dataset.img;

            });

        });

    }

    /*====================================================
      6. DONATION QUANTITY
    ====================================================*/

    const qtyInput = document.getElementById("qtyInput");
    const qtyMinus = document.getElementById("qtyDecrease");
    const qtyPlus = document.getElementById("qtyIncrease");

    if (qtyInput && qtyMinus && qtyPlus) {

        qtyMinus.addEventListener("click", function () {

            let value = parseInt(qtyInput.value) || 1;

            qtyInput.value = Math.max(1, value - 1);

        });

        qtyPlus.addEventListener("click", function () {

            let value = parseInt(qtyInput.value) || 1;

            qtyInput.value = value + 1;

        });

    }

});