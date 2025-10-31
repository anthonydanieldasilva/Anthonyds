document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 500);
    });
    gsap.ticker.lagSmoothing(0);

    const images = document.querySelectorAll(".images img");
    const content = document.querySelector(".content");

    ScrollTrigger.create({
        trigger: ".hero",
        start: "top top",
        end: `+=${window.innerHeight * 4}px`,
        pin: true,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
            const progress = self.progress;

            const totalImages = gsap.utils.toArray(".images .mask-img").length;
            const segmentSize = 1 / totalImages;

            gsap.utils.toArray(".images .mask-img").forEach((img, index) => {
                const imageStart = index * segmentSize;
                const imageEnd = (index + 1) * segmentSize;

                let imageProgress = 0;

                if (progress >= imageStart && progress <= imageEnd) {
                    imageProgress = (progress - imageStart) / segmentSize;
                } else if (progress > imageEnd) {
                    imageProgress = 1;
                }

                const leftgradie = 50 - imageProgress * 50;
                const rightgradie = 50 + imageProgress * 50;
                const deg = 90 + imageProgress * 40;
                gsap.set(img, {
                    maskImage: `linear-gradient(${deg}deg, black ${leftgradie}%, transparent ${leftgradie}%, transparent ${rightgradie}%, black ${rightgradie}%)`
                });
            });
        }
    });
});


// ===== GSAP Slogan Rotator — data-slogans + data-timing, re-init safe =====
(function () {
  // Public API for AJAX/Barba: window.SloganOverlay.init([selector]), .destroy([selector])
  const Instances = new Map();

  function parseSlogans(root) {
    const line = root.querySelector(".slogan-line");
    let slogansAttr = root.dataset.slogans || "";
    let slogans;
    try {
      slogans = JSON.parse(slogansAttr);
    } catch (e) {
      slogans = slogansAttr
        .split(/\||,/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (!slogans || !slogans.length) {
      slogans = [
        "Fallback Message One",
        "Fallback Message Two",
        "Fallback Message Three",
        "Fallback Message Four",
        "Fallback Message Five",
        "Fallback Message Six",
        "Fallback Message Seven",
        "Fallback Message Eight",
        "Fallback Message Nine",

      ];
    }
    return { slogans, line };
  }

  function parseTiming(root) {
    // data-timing="in,out,hold" -> numbers in seconds
    const raw = (root.dataset.timing || "")
      .split(",")
      .map(Number)
      .filter((n) => !Number.isNaN(n));
    const [durIn = 0.8, durOut = 0.6, hold = 1.4] = raw; // defaults
    return { durIn, durOut, hold };
  }

  function setLine(lineEl, text) {
    lineEl.innerHTML = "";
    const frag = document.createDocumentFragment();
    [...text].forEach((ch) => {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch;
      frag.appendChild(span);
    });
    lineEl.appendChild(frag);
    return lineEl.querySelectorAll(".char");
  }

  function createInstance(root) {
    if (typeof gsap === "undefined") return null; // GSAP not loaded—bail quietly
    const { slogans, line } = parseSlogans(root);
    if (!line) return null;

    const { durIn, durOut, hold } = parseTiming(root);
    let i = 0;

    const playNext = () => {
      const chars = setLine(line, slogans[i % slogans.length]);
      const tweenIn = gsap.fromTo(
        chars,
        { y: 28, opacity: 0, filter: "blur(8px)", scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          scale: 1,
          duration: durIn,
          ease: "power3.out",
          stagger: 0.012
        }
      );
      const tweenOut = gsap.to(chars, {
        y: -24,
        opacity: 0,
        filter: "blur(10px)",
        duration: durOut,
        ease: "power2.in",
        stagger: 0.01,
        delay: durIn + hold,
        onComplete: () => {
          i++;
          playNext();
        }
      });
      return [tweenIn, tweenOut];
    };

    const tweens = playNext();

    function destroy() {
      gsap.killTweensOf(root.querySelectorAll(".char"));
      gsap.killTweensOf(line);
      // Optional: reset content
      // line.textContent = "";
    }

    return { destroy, tweens };
  }

  function init(selector) {
    const sel = selector || "#sloganOverlay";
    const root = document.querySelector(sel);
    if (!root) return null; // element not present — no errors

    // If already running, clean up first (prevents duplicates after AJAX)
    const prev = Instances.get(root);
    if (prev && prev.destroy) {
      prev.destroy();
      Instances.delete(root);
    }

    const inst = createInstance(root);
    if (inst) Instances.set(root, inst);
    return inst;
  }

  function destroy(selector) {
    const sel = selector || "#sloganOverlay";
    const root = document.querySelector(sel);
    if (!root) return;
    const inst = Instances.get(root);
    if (inst && inst.destroy) {
      inst.destroy();
      Instances.delete(root);
    }
  }

  // Export API
  window.SloganOverlay = window.SloganOverlay || { init, destroy };

  // Auto-init (safe to call multiple times)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => init());
  } else {
    init();
  }
})();