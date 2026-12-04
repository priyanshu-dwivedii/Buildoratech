/* ==========================================================================
   SUHO.STUDIO EXACT REVERSE-ENGINEERED MOTION & INTERACTION ENGINE
   1:1 Replication of https://suho.studio/
   - Lenis Smooth Momentum Scrolling (GSAP Ticker Synced)
   - #about Runway Kinetic Word-Split Reveal
   - #work Selected Works Moviola Timeline (Scrub, Hold, Slide, Timecode)
   - #shorts Light Table Stagger & Hover Previews
   - #personal-edits 3D Unfolding Artwork & Perspective
   - Personal Films (Deadlock, Reze, Silksong) Scroll-Linked Transitions
   - #clients Dual-Column Roster, Kinetic Text & Continuous Ticker Rails
   - Real-Time Dust Particle Canvas & Twinkling ASCII Night Sky
   - Floating Navigation Dock & Fullscreen Menu Modal
   ========================================================================== */

(function () {
  'use strict';

  const isCompactPerf = window.matchMedia('(max-width: 991px), (pointer: coarse)').matches;

  let lenisInstance = null;
  let currentDockLabel = '';
  let currentDockDark = null;
  let cachedDockPill = null;
  let cachedDockEl = null;
  let cachedHeroPill = null;
  let cachedHeroPillLabel = null;
  let cachedCardSection = null;
  let dockCacheReady = false;

  // Wait for document to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    try {
      initLenisScroll();
      initHeroSection();
      initContactSection();
      initFloatingDockAndModal();

      // Stagger below-the-fold ScrollTrigger & DOM-splitting setup across separate tasks
      // so no single task exceeds 50ms (keeps TBT near 0ms while preserving all animations)
      const deferredQueue = [
        initAboutAnimations,
        initSelectedWorksMoviola,
        initShortsFlipAndPersonal,
        initPersonalFilms,
        initClientsSection
      ];
      let qi = 0;
      function runNextInit() {
        if (qi < deferredQueue.length) {
          try {
            deferredQueue[qi++]();
          } catch (err) {
            console.error("SUHO DEFERRED INIT ERROR:", err);
          }
          setTimeout(runNextInit, 0);
        } else if (typeof ScrollTrigger !== 'undefined') {
          if (document.readyState === 'complete') {
            ScrollTrigger.refresh();
          } else {
            window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
          }
        }
      }
      requestAnimationFrame(() => setTimeout(runNextInit, 0));
    } catch (e) {
      console.error("SUHO INIT ERROR:", e);
    }
  }

  /* ==========================================================================
     1. LENIS SMOOTH MOMENTUM SCROLLING
     ========================================================================== */

  /* ==========================================================================
     GLOBAL DOCK MANAGER (Zero DOM Thrashing & Cached State)
     ========================================================================== */

  function setDockState(label, isDark) {
    if (currentDockLabel === label && currentDockDark === isDark) return;

    if (!dockCacheReady) {
      cachedDockPill = document.getElementById('suho-dock-label') || document.querySelector('.suho-dock-current-section');
      cachedDockEl = document.getElementById('suho-floating-dock') || document.querySelector('.suho-floating-dock-container');
      cachedHeroPill = document.getElementById('pill');
      cachedHeroPillLabel = document.getElementById('pillLabel');
      cachedCardSection = document.getElementById('suho-card-menu-current-section');
      dockCacheReady = true;
    }

    if (currentDockLabel !== label) {
      if (cachedDockPill) cachedDockPill.textContent = label;
      if (cachedHeroPillLabel) cachedHeroPillLabel.textContent = label;
      if (cachedCardSection) cachedCardSection.textContent = label;
      currentDockLabel = label;
    }

    if (currentDockDark !== isDark) {
      if (cachedDockEl) cachedDockEl.classList.toggle('is-dark', Boolean(isDark));
      if (cachedHeroPill) {
        cachedHeroPill.classList.remove('hide');
        cachedHeroPill.classList.toggle('light', !isDark);
      }
      currentDockDark = isDark;
    }
  }

  function initLenisScroll() {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    document.documentElement.style.scrollBehavior = 'auto';
    if (document.body) document.body.style.scrollBehavior = 'auto';

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
    }

    // On touch devices, native hardware-accelerated scroll is much smoother than Lenis RAF hijacking
    if (!isTouchDevice && typeof Lenis !== 'undefined') {
      lenisInstance = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5,
        syncTouch: false,
        autoResize: true
      });
      window.lenis = lenisInstance;

      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        lenisInstance.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(500, 33);
      } else {
        function raf(time) {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    // Smooth scroll for anchor navigation links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#' || anchor.classList.contains('open-form-cta') || anchor.hasAttribute('data-open-form')) return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          if (lenisInstance) {
            lenisInstance.scrollTo(target, {
              offset: 0,
              duration: 1.2,
              easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }

  /* ==========================================================================
     2. HERO SANCTUARY INTERACTION & BACKGROUND TRANSITION
     Replicates reference video & live suho.studio:
     - 5200px runway with smooth cinematic descent down cathedral steps
     - Keywords synced with scroll descent (Digital Experiences -> Web Development -> Modern Interfaces -> Creative Code)
     - Center-bottom walking cue ("KEEP SCROLLING ↓") matching reference
     - Hero text stays pinned throughout the walk
     - Background transitions to pitch-black void before #about slides up
     ========================================================================== */
  function initHeroSection() {
    const hero = document.getElementById('hero');
    if (!hero) return;

    // Set initial dock state for hero
    setDockState('HOME', true);

    const keywords = [
      'Custom Websites',
      'AI Agents',
      'Modern Websites',
      'AI Automation'
    ];
    let kwIndex = 0;
    const kwText = document.getElementById('hero-keyword-text');
    let isTransitioningKw = false;

    function swapKeyword(targetIdx) {
      if (isTransitioningKw || kwIndex === targetIdx || !kwText) return;
      isTransitioningKw = true;
      kwIndex = targetIdx;

      if (typeof gsap !== 'undefined') {
        gsap.to(kwText, {
          opacity: 0,
          y: -12,
          filter: 'blur(5px)',
          duration: 0.32,
          ease: 'power2.in',
          onComplete: () => {
            kwText.textContent = keywords[kwIndex];
            gsap.fromTo(
              kwText,
              { opacity: 0, y: 12, filter: 'blur(5px)' },
              {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                duration: 0.36,
                ease: 'power2.out',
                onComplete: () => {
                  isTransitioningKw = false;
                }
              }
            );
          }
        });
      } else {
        kwText.textContent = keywords[kwIndex];
        isTransitioningKw = false;
      }
    }

    // Auto-cycle keywords when idle at the very top
    let autoCycleTimer = setInterval(() => {
      if (window.scrollY < 80) {
        const nextIdx = (kwIndex + 1) % keywords.length;
        swapKeyword(nextIdx);
      }
    }, 3200);

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const cathedral = document.getElementById('hero-cathedral-layer');
    const redGlow = document.querySelector('.sanctuary-red-portal-glow');
    const candles = document.querySelectorAll('.sanctuary-candle-glow');
    const darkness = document.getElementById('hero-darkness-overlay');
    const initialCue = document.getElementById('hero-scroll-cue');
    const walkingCue = document.getElementById('hero-walking-scroll-cue');
    const dock = document.getElementById('suho-floating-dock') || document.querySelector('.suho-floating-dock-container');
    const runway = document.getElementById('hero-runway') || hero;

    if (cathedral && runway) {
      ScrollTrigger.create({
        trigger: runway,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;

          // 0. Update 3D WebGL Camera, continuous vertical energy beam & subtle dust particles
          if (window.SanctuaryWebGL && typeof window.SanctuaryWebGL.updateScroll === 'function') {
            window.SanctuaryWebGL.updateScroll(p);
          }

          // 1. Smooth progressive camera walk matching reference video:
          const walkFactor = Math.min(1, p / 0.85);
          gsap.set(cathedral, {
            scale: 1 + walkFactor * 0.42,
            yPercent: -walkFactor * 14,
            transformOrigin: '50% 55%'
          });

          // 2. Candlelights descend down and fade out
          if (candles.length > 0) {
            const candleAlpha = Math.max(0, 1 - walkFactor * 1.8);
            candles.forEach((c) => {
              gsap.set(c, {
                opacity: candleAlpha,
                yPercent: walkFactor * 25
              });
            });
          }

          // 4. Keyword rotation tied to scroll descent
          let scrollKwIdx = 0;
          if (p < 0.22) scrollKwIdx = 0;
          else if (p < 0.45) scrollKwIdx = 1;
          else if (p < 0.68) scrollKwIdx = 2;
          else scrollKwIdx = 3;

          swapKeyword(scrollKwIdx);

          // 5. Scroll cue and Floating Dock visibility handoff:
          // - At p <= 0.015: initial left cue is visible, dock shows HOME (dark)
          // - During walk 0.015 < p < 0.80: initial cue hides, dock hides, center KEEP SCROLLING displays
          // - Approaching about p >= 0.80: KEEP SCROLLING fades
          // - At about overlap p >= 0.83: dock re-appears showing ABOUT (light)
          if (initialCue) {
            gsap.set(initialCue, { opacity: p > 0.015 ? 0 : 1 });
          }

          if (walkingCue) {
            let walkCueAlpha = 0;
            if (p > 0.015 && p < 0.80) {
              walkCueAlpha = 1;
            }
            gsap.set(walkingCue, { opacity: walkCueAlpha });
          }

          if (dock) {
            if (p <= 0.015) {
              gsap.set(dock, { opacity: 1, pointerEvents: 'auto' });
              setDockState('HOME', true);
            } else if (p < 0.83) {
              gsap.set(dock, { opacity: 0, pointerEvents: 'none' });
            } else {
              gsap.set(dock, { opacity: 1, pointerEvents: 'auto' });
              setDockState('ABOUT', false);
            }
          }

          // 6. Background darkness overlay:
          // Smoothly dims cathedral to pitch black between p = 0.70 -> 0.84
          if (darkness) {
            let darkAlpha = 0;
            if (p >= 0.70) {
              darkAlpha = Math.min(1, (p - 0.70) / 0.14);
            }
            gsap.set(darkness, { opacity: darkAlpha });
          }
        }
      });
    }
  }

  function initAboutAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const heroStage = document.getElementById('bh');
    const heroCopy = heroStage ? heroStage.querySelector('.copy') : null;
    const heroCredit = heroStage ? heroStage.querySelector('.credit') : null;
    const heroCue = heroStage ? heroStage.querySelector('.cue') : null;
    const heroKeep = heroStage ? heroStage.querySelector('.keep') : null;

    const heroPortal = aboutSection.querySelector('#heroDoorPortal');
    const doorLeafLeft = aboutSection.querySelector('#doorLeafLeft');
    const doorLeafRight = aboutSection.querySelector('#doorLeafRight');
    const doorShadowLeft = aboutSection.querySelector('#doorShadowLeft');
    const doorShadowRight = aboutSection.querySelector('#doorShadowRight');
    const doorPortalBeam = aboutSection.querySelector('#doorPortalBeam');

    const faceEnter = aboutSection.querySelector('[data-shift-face="enter"]');
    const faceFrom = aboutSection.querySelector('[data-shift-face="from"]');
    const faceTo = aboutSection.querySelector('[data-shift-face="to"]');
    const wordInners = aboutSection.querySelectorAll('.about-reel-module-scss-module__ba9t6W__wordInner');
    const chipWraps = aboutSection.querySelectorAll('.about-reel-module-scss-module__ba9t6W__chipWrap');
    const threshold = aboutSection.querySelector('.professional-threshold-module-scss-module__j1S6cG__threshold');
    const blackField = aboutSection.querySelector('.professional-threshold-module-scss-module__j1S6cG__blackField');
    const whiteField = aboutSection.querySelector('.professional-threshold-module-scss-module__j1S6cG__whiteField');
    const trailItems = aboutSection.querySelectorAll('.professional-threshold-module-scss-module__j1S6cG__trailItem');

    // Ensure door leaf canvases are rendered with frame 222
    if (typeof window.updateDoorCanvases === 'function') {
      window.updateDoorCanvases();
    }

    // Autoplay all about videos loop muted
    aboutSection.querySelectorAll('video').forEach((v) => {
      v.muted = true;
      v.loop = true;
      v.play().catch(() => { });
    });

    // 1. Kinetic Text Reveal on initial entry into #about
    if (wordInners.length > 0) {
      gsap.fromTo(
        wordInners,
        { y: '115%' },
        {
          y: '0%',
          stagger: 0.016,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: aboutSection,
            start: 'top 85%',
            once: true
          }
        }
      );
    }

    if (chipWraps.length > 0) {
      gsap.fromTo(
        chipWraps,
        { scale: 0.8, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          stagger: 0.07,
          duration: 0.75,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: aboutSection,
            start: 'top 80%',
            once: true
          }
        }
      );
    }

    // Set initial states for Cathedral Walk, Door Opening & Universe Shift
    if (heroStage) {
      gsap.set(heroStage, { autoAlpha: 1, pointerEvents: 'auto' });
    }
    if (heroCopy) {
      gsap.set(heroCopy, { opacity: 1, filter: 'blur(0px)' });
    }
    if (heroCredit) {
      gsap.set(heroCredit, { opacity: 1, filter: 'blur(0px)' });
    }
    if (doorLeafLeft) {
      gsap.set(doorLeafLeft, {
        transformOrigin: 'left center',
        transform: 'perspective(1200px) rotateY(0deg) translateZ(0)'
      });
    }
    if (doorLeafRight) {
      gsap.set(doorLeafRight, {
        transformOrigin: 'right center',
        transform: 'perspective(1200px) rotateY(0deg) translateZ(0)'
      });
    }
    if (doorShadowLeft) gsap.set(doorShadowLeft, { backgroundColor: 'rgba(0, 0, 0, 0)' });
    if (doorShadowRight) gsap.set(doorShadowRight, { backgroundColor: 'rgba(0, 0, 0, 0)' });
    if (doorPortalBeam) {
      gsap.set(doorPortalBeam, { opacity: 0.15, transform: 'translateX(-50%) scaleX(1)' });
    }
    if (heroPortal) {
      gsap.set(heroPortal, { autoAlpha: 0 });
    }

    if (faceEnter) {
      gsap.set(faceEnter, {
        transformOrigin: '50% 50%',
        transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(0.48)',
        filter: isCompactPerf ? 'none' : 'blur(10px)',
        opacity: 0,
        borderRadius: '26px',
        boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
        autoAlpha: 1,
        zIndex: 5
      });
    }

    if (faceFrom) {
      gsap.set(faceFrom, {
        transformOrigin: '50% 50%',
        transform: 'perspective(1400px) rotate(-4.5deg) rotateY(-18deg) scale(0.74)',
        borderRadius: '24px',
        boxShadow: '0 35px 80px rgba(0, 0, 0, 0.75)',
        autoAlpha: 0,
        zIndex: 3
      });
    }

    if (faceTo) {
      gsap.set(faceTo, { autoAlpha: 0, y: 0, zIndex: 12 });
    }

    if (threshold) {
      gsap.set(threshold, { autoAlpha: 0, zIndex: 10 });
    }

    if (whiteField) {
      gsap.set(whiteField, {
        clipPath: 'polygon(0% 100%, 0% 100%, 25% 100%, 50% 100%, 75% 100%, 100% 100%, 100% 100%, 0% 100%)'
      });
    }

    if (trailItems.length > 0) {
      gsap.set(trailItems, { autoAlpha: 0, scale: 0.85 });
    }

    // MASTER 3D SHIFT SINGLE-CARD FLIP & DIAGONAL THRESHOLD & WRITE-TEXT TIMELINE
    if (faceEnter && faceFrom) {
      const whiteField = faceFrom.querySelector('[data-threshold-white="true"]');
      const chars = faceTo ? faceTo.querySelectorAll('.cover-char') : [];
      const reel = faceTo ? faceTo.querySelector('.selected-reel-module-scss-module__jyL1uW__reel') : null;

      if (whiteField) {
        gsap.set(whiteField, {
          clipPath: 'polygon(0% 100%, 0% 100%, 25% 100%, 50% 100%, 75% 100%, 100% 100%, 100% 100%, 0% 100%)'
        });
      }

      if (faceTo) {
        gsap.set(faceTo, { autoAlpha: 0, y: 0, zIndex: 12 });
      }
      if (chars.length > 0) {
        gsap.set(chars, { autoAlpha: 0, yPercent: 46 });
      }
      if (reel) {
        gsap.set(reel, { autoAlpha: 0, y: 35 });
      }

      const cachedPill = document.getElementById('pill');
      const cachedPillLabel = document.getElementById('pillLabel');
      let lastShiftPhase = -1;

      const shiftTl = gsap.timeline({
        scrollTrigger: {
          trigger: aboutSection,
          start: 'top top',
          end: 'bottom bottom',
          scrub: isCompactPerf ? 0.35 : 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const phase = p < 0.35 ? 0 : (p < 0.66 ? 1 : (p < 0.85 ? 2 : 3));
            if (phase === lastShiftPhase) return;
            lastShiftPhase = phase;

            if (phase === 0) {
              if (typeof setDockState === 'function') setDockState('HOME', true);
              if (cachedPillLabel) cachedPillLabel.textContent = 'Home';
              if (cachedPill) cachedPill.classList.toggle('light', false);
            } else if (phase === 1) {
              if (typeof setDockState === 'function') setDockState('ABOUT', false);
              if (cachedPillLabel) cachedPillLabel.textContent = 'About';
              if (cachedPill) cachedPill.classList.toggle('light', true);
            } else if (phase === 2) {
              if (typeof setDockState === 'function') setDockState('WORK', true);
              if (cachedPillLabel) cachedPillLabel.textContent = 'Work';
              if (cachedPill) cachedPill.classList.toggle('light', false);
            } else {
              if (typeof setDockState === 'function') setDockState('WORK', false);
              if (cachedPillLabel) cachedPillLabel.textContent = 'Work';
              if (cachedPill) cachedPill.classList.toggle('light', true);
            }
          }
        }
      });

      let currentWordIdx = 0;
      const frameTracker = { frame: 0 };

      // Phase 1: 0.00 -> 0.35 Scrub cathedral walk from Frame 0 to Frame 222
      shiftTl.to(
        frameTracker,
        {
          frame: 222,
          ease: 'none',
          duration: 0.35,
          onUpdate: () => {
            const fr = frameTracker.frame;
            if (typeof window.drawHeroFrame === 'function') {
              window.drawHeroFrame(fr);
            }
            if (window.heroWords && typeof window.swapHeroWord === 'function') {
              let wi = 0;
              window.heroWords.forEach((w, i) => { if (fr >= w[1]) wi = i; });
              if (wi !== currentWordIdx) {
                currentWordIdx = wi;
                window.swapHeroWord(window.heroWords[wi][0]);
              }
            }
          }
        },
        0
      );

      // Fade cues and copy smoothly during cathedral walk (delayed so copy stays crisp during the walk)
      if (heroCue) {
        shiftTl.to(heroCue, { opacity: 0, duration: 0.02 }, 0.01);
      }
      const targetsToFade = [heroCopy, heroCredit].filter(Boolean);
      if (targetsToFade.length > 0) {
        const fadeProps = isCompactPerf
          ? { opacity: 0, y: -14, ease: 'power2.in', duration: 0.06 }
          : { opacity: 0, filter: 'blur(8px)', ease: 'power2.in', duration: 0.06 };
        shiftTl.to(targetsToFade, fadeProps, 0.28);
      }
      if (heroKeep) {
        shiftTl.to(heroKeep, { opacity: 1, duration: 0.03 }, 0.01);
        shiftTl.to(heroKeep, { opacity: 0, duration: 0.05 }, 0.28);
      }

      // At 0.35: Camera reaches closed gate (frame 222).
      // Seamlessly switch to 3D Door Portal overlay (painted with Frame 222)
      if (heroPortal) {
        shiftTl.set(heroPortal, { autoAlpha: 1 }, 0.35);
      }
      if (heroStage) {
        shiftTl.set(heroStage, { autoAlpha: 0, pointerEvents: 'none' }, 0.35);
      }

      // Phase 2: 0.35 -> 0.44 Doors swing open in 3D perspective, beam flares, About Us zooms in
      if (doorLeafLeft) {
        shiftTl.to(
          doorLeafLeft,
          {
            transform: 'perspective(1200px) rotateY(90deg) translateZ(0)',
            ease: 'power2.inOut',
            duration: 0.09
          },
          0.35
        );
      }
      if (doorLeafRight) {
        shiftTl.to(
          doorLeafRight,
          {
            transform: 'perspective(1200px) rotateY(-90deg) translateZ(0)',
            ease: 'power2.inOut',
            duration: 0.09
          },
          0.35
        );
      }
      if (doorShadowLeft && doorShadowRight) {
        shiftTl.to(
          [doorShadowLeft, doorShadowRight],
          {
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            ease: 'power1.in',
            duration: 0.09
          },
          0.35
        );
      }
      if (doorPortalBeam) {
        shiftTl.to(
          doorPortalBeam,
          {
            opacity: 1,
            transform: 'translateX(-50%) scaleX(4)',
            ease: 'power1.in',
            duration: 0.04
          },
          0.35
        );
        shiftTl.to(
          doorPortalBeam,
          {
            opacity: 0,
            transform: 'translateX(-50%) scaleX(9)',
            ease: 'power1.out',
            duration: 0.05
          },
          0.39
        );
      }
      if (faceEnter) {
        const enterProps = {
          transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(1)',
          opacity: 1,
          borderRadius: '0px',
          ease: 'power2.out',
          duration: 0.09
        };
        if (!isCompactPerf) enterProps.filter = 'blur(0px)';
        shiftTl.to(faceEnter, enterProps, 0.35);
      }
      if (heroPortal) {
        shiftTl.to(
          heroPortal,
          {
            autoAlpha: 0,
            ease: 'power1.out',
            duration: 0.02
          },
          0.42
        );
      }

      // Phase 3: 0.44 -> 0.58 Smooth scroll through reference About section
      const aboutScrollInner = aboutSection.querySelector('#reference-about-container');
      if (aboutScrollInner) {
        // Split .about-headline text into non-breaking words containing per-character spans for scroll-ink illumination
        const splitHeadlineChars = (headline) => {
          if (!headline || headline.dataset.charsSplit === 'true') {
            return headline ? Array.from(headline.querySelectorAll('.about-anim-char')) : [];
          }
          headline.dataset.charsSplit = 'true';
          const chars = [];
          const processNode = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              const parts = node.textContent.split(/(\s+)/);
              const frag = document.createDocumentFragment();
              parts.forEach((part) => {
                if (!part) return;
                if (/^\s+$/.test(part)) {
                  frag.appendChild(document.createTextNode(part));
                } else {
                  const wordSpan = document.createElement('span');
                  wordSpan.className = 'about-anim-word';
                  wordSpan.style.display = 'inline-block';
                  wordSpan.style.whiteSpace = 'nowrap';
                  if (isCompactPerf) {
                    wordSpan.textContent = part;
                    chars.push(wordSpan);
                  } else {
                    for (const ch of part) {
                      const charSpan = document.createElement('span');
                      charSpan.className = 'about-anim-char';
                      charSpan.style.display = 'inline-block';
                      charSpan.textContent = ch;
                      wordSpan.appendChild(charSpan);
                      chars.push(charSpan);
                    }
                  }
                  frag.appendChild(wordSpan);
                }
              });
              node.parentNode.replaceChild(frag, node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              Array.from(node.childNodes).forEach(processNode);
            }
          };
          Array.from(headline.childNodes).forEach(processNode);
          return chars;
        };

        const principlesHeadline = aboutScrollInner.querySelector('.about-principles-block .about-headline');
        const principlesChars = splitHeadlineChars(principlesHeadline);
        if (principlesChars.length > 0) {
          gsap.set(principlesChars, { opacity: 0.16, y: 3 });
          shiftTl.to(
            principlesChars,
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              stagger: { amount: 0.042, from: 'start' },
              duration: 0.008
            },
            0.435
          );
        }

        const principleCards = aboutScrollInner.querySelectorAll('.about-principles-block .about-principle-card');
        if (principleCards.length > 0) {
          gsap.set(principleCards, { opacity: 0.25, y: 20 });
          shiftTl.to(
            principleCards,
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              stagger: 0.005,
              duration: 0.02
            },
            0.44
          );
        }

        const teamHeadline = aboutScrollInner.querySelector('.about-team-block .about-team-headline');
        const teamChars = splitHeadlineChars(teamHeadline);
        if (teamChars.length > 0) {
          gsap.set(teamChars, { opacity: 0.16, y: 3 });
          shiftTl.to(
            teamChars,
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              stagger: { amount: 0.036, from: 'start' },
              duration: 0.008
            },
            0.505
          );
        }

        shiftTl.to(
          aboutScrollInner,
          {
            y: () => {
              const h = aboutScrollInner.scrollHeight;
              const vh = window.innerHeight;
              return -Math.max(0, h - vh + 60);
            },
            ease: 'none',
            duration: 0.14
          },
          0.44
        );
      }

      // Phase 4: 0.58 -> 0.61 Hold flat while reading team section
      shiftTl.to({}, { duration: 0.03 }, 0.58);

      // Phase 5: 0.61 -> 0.66 Card lifts off and tilts into 3D perspective with rounded corners
      const liftProps = {
        transform: 'perspective(1400px) rotate(-4.5deg) rotateY(18deg) scale(0.72)',
        borderRadius: '26px',
        ease: 'power2.inOut',
        duration: 0.05
      };
      if (!isCompactPerf) {
        liftProps.boxShadow = '0 3.5rem 7rem rgba(2, 2, 6, 0.62)';
      }
      shiftTl.to(faceEnter, liftProps, 0.61);

      // Phase 6: 0.66 -> 0.70 Front face flips edge-on (18deg -> 90deg)
      shiftTl.to(
        faceEnter,
        {
          transform: 'perspective(1400px) rotate(0deg) rotateY(90deg) scale(0.62)',
          borderRadius: '26px',
          boxShadow: '0 3.5rem 7rem rgba(2, 2, 6, 0.62)',
          ease: 'power1.in',
          duration: 0.04
        },
        0.66
      );
      shiftTl.set(faceEnter, { autoAlpha: 0 }, 0.70);

      // Back face ("On the clock.") takes over at -90deg
      shiftTl.set(
        faceFrom,
        {
          autoAlpha: 1,
          transform: 'perspective(1400px) rotate(0deg) rotateY(-90deg) scale(0.62)',
          borderRadius: '26px',
          boxShadow: '0 3.5rem 7rem rgba(2, 2, 6, 0.62)'
        },
        0.70
      );

      // Phase 7: 0.70 -> 0.74 Back face flips from -90deg into view
      shiftTl.to(
        faceFrom,
        {
          transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(0.72)',
          borderRadius: '26px',
          boxShadow: '0 3.5rem 7rem rgba(2, 2, 6, 0.62)',
          ease: 'power1.out',
          duration: 0.04
        },
        0.70
      );

      // Phase 8: 0.74 -> 0.78 Card expands to fullscreen flat
      shiftTl.to(
        faceFrom,
        {
          transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(1)',
          borderRadius: '0px',
          boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
          ease: 'power2.inOut',
          duration: 0.04
        },
        0.74
      );

      // Phase 9: 0.78 -> 0.81 Hold fullscreen black "On the clock."
      shiftTl.to({}, { duration: 0.03 }, 0.78);

      // Phase 10: 0.81 -> 0.87 Diagonal Paper Threshold Wipe (Authentic Suho Reference)
      if (whiteField) {
        shiftTl.fromTo(
          whiteField,
          {
            clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 100%)'
          },
          {
            clipPath: 'polygon(0% 100%, 0% 92%, 0% 85%, 0% 75%, 10% 88%, 20% 100%, 0% 100%, 0% 100%)',
            ease: 'sine.in',
            duration: 0.015
          },
          0.81
        );
        shiftTl.to(
          whiteField,
          {
            clipPath: 'polygon(0% 100%, 0% 68%, 25% 54%, 50% 40%, 75% 25%, 100% 10%, 100% 100%, 0% 100%)',
            ease: 'sine.inOut',
            duration: 0.025
          },
          0.825
        );
        shiftTl.to(
          whiteField,
          {
            clipPath: 'polygon(0% 100%, 0% 8%, 25% 6%, 50% 4%, 75% 2%, 100% 0%, 100% 100%, 0% 100%)',
            ease: 'sine.out',
            duration: 0.015
          },
          0.85
        );
        shiftTl.to(
          whiteField,
          {
            clipPath: 'polygon(0% 100%, 0% 0%, 25% 0%, 50% 0%, 75% 0%, 100% 0%, 100% 100%, 0% 100%)',
            ease: 'power1.out',
            duration: 0.015
          },
          0.865
        );
      }

      // Phase 11: 0.88 -> 0.91 Hold paper stable and clear for reading
      shiftTl.to({}, { duration: 0.03 }, 0.88);

      // Phase 12: 0.91 -> 1.00 Seamless transition as #shorts glides across clean paper
      shiftTl.to({}, { duration: 0.09 }, 0.91);

      // Phase 9: Optional handoff if faceTo exists
      if (faceTo) {
        // 0.90 -> 0.92: Dissolve out faceFrom, reveal faceTo on pure paper background
        shiftTl.to(faceFrom, { autoAlpha: 0, duration: 0.02, ease: 'power1.in' }, 0.90);
        shiftTl.to(faceTo, { autoAlpha: 1, duration: 0.02, ease: 'power1.out' }, 0.90);

        // 0.92 -> 0.97: Authentic character write-in animation (createWriteTextTween)
        // Midpoint matches Image 1 ("A selection o")
        // End matches Image 2 (full 3-line statement)
        if (chars.length > 0) {
          shiftTl.to(
            chars,
            {
              autoAlpha: 1,
              yPercent: 0,
              duration: 0.025,
              ease: 'power2.out',
              stagger: { amount: 0.035, from: 'start' }
            },
            0.92
          );
        }

        // 0.97 -> 0.985: Hold full typed statement for reading
        shiftTl.to({}, { duration: 0.015 });

        // 0.985 -> 1.00: Showreel video fades and slides smoothly into view underneath
        if (reel) {
          shiftTl.fromTo(
            reel,
            { autoAlpha: 0, y: 35 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.015,
              ease: 'power2.out'
            },
            0.985
          );
        }
      }
    }
  }

  /* ==========================================================================
     3. #WORK SELECTED WORKS MOVIOLA TIMELINE
     Exact state machine from Suho chunk 2:
     - Beat "leaf" (0..1): scrub film, progress line expands, clock ticks
     - Beat "hold" (1..1.55): pause scrub, live video playback, prompt to play
     - Beat "slide" (1.55..2): power2.inOut slide to next reel
     ========================================================================== */
  function initSelectedWorksMoviola() {
    const workSection = document.getElementById('work');
    if (!workSection) return;

    const stage = workSection.querySelector('.selected-works-module-scss-module__empi-a__stage');
    const feedVideo = workSection.querySelector('.selected-works-module-scss-module__empi-a__feed');
    const railFill = workSection.querySelector('.selected-works-module-scss-module__empi-a__railFill');
    const railClock = workSection.querySelector('.selected-works-module-scss-module__empi-a__railClock span:first-child');
    const cueLabel = workSection.querySelector('.selected-works-module-scss-module__empi-a__cueLabel');
    const cueWrap = workSection.querySelector('.selected-works-module-scss-module__empi-a__cue');
    const playBtn = workSection.querySelector('.selected-works-module-scss-module__empi-a__play');
    const targetButtons = workSection.querySelectorAll('.selected-works-module-scss-module__empi-a__target');
    const infoTitle = workSection.querySelector('.selected-works-module-scss-module__empi-a__infoTrigger span:last-child');
    const infoDesc = workSection.querySelector('.selected-works-module-scss-module__empi-a__infoTooltipInner');

    const reelList = [
      {
        id: '01',
        title: 'Product Motion Design',
        discipline: 'Product Motion Design',
        desc: 'Precision 3D animations, interface physics, and hardware rendering for high-growth tech brands.',
        src: '/assets/videos/suho/profissional_1_preview.mp4',
        duration: 41
      },
      {
        id: '02',
        title: 'Long-form Video Editing',
        discipline: 'Long-form Video Editing',
        desc: 'Narrative structure, comedic pacing, and visual storytelling that hold viewer retention past 70%.',
        src: '/assets/videos/suho/profissional_2_preview.mp4',
        duration: 58
      },
      {
        id: '03',
        title: 'Motion Identity Design',
        discipline: 'Motion Identity Design',
        desc: 'Design systems brought to life with kinetic rules, custom transitions, and sound-synced identity.',
        src: '/assets/videos/suho/about_preview.mp4',
        duration: 32
      }
    ];

    let currentReelIndex = 0;
    let isPlayingManually = false;

    function formatTime(secs) {
      if (isNaN(secs) || secs < 0) secs = 0;
      const m = Math.floor(secs / 60);
      const s = Math.floor(secs % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    function switchReel(index) {
      if (index === currentReelIndex && feedVideo && feedVideo.src) return;
      currentReelIndex = index;
      const item = reelList[index];
      if (!item) return;

      if (infoTitle) infoTitle.textContent = item.discipline;
      if (infoDesc) infoDesc.textContent = item.desc;

      targetButtons.forEach((btn, i) => {
        btn.setAttribute('aria-pressed', i === index ? 'true' : 'false');
      });

      if (feedVideo) {
        feedVideo.src = item.src;
        feedVideo.currentTime = 0;
        feedVideo.play().catch(() => { });
      }
    }

    // Target buttons click
    targetButtons.forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        switchReel(index);
      });
    });

    // Play button click
    if (playBtn && feedVideo) {
      playBtn.addEventListener('click', () => {
        if (feedVideo.paused) {
          feedVideo.play();
          isPlayingManually = true;
          playBtn.style.opacity = '0.35';
        } else {
          feedVideo.pause();
          isPlayingManually = false;
          playBtn.style.opacity = '1';
        }
      });
    }

    // Scroll-driven Moviola state machine
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      const totalReels = reelList.length;
      const state = { t: 0 };
      const easeSlide = gsap.parseEase('power2.inOut');

      gsap.timeline({
        scrollTrigger: {
          trigger: workSection,
          start: 'top top',
          end: 'bottom bottom',
          scrub: isCompactPerf ? 0.35 : 0.65,
          onUpdate: (self) => {
            const rawT = self.progress * totalReels * 2;
            const reelIdx = Math.min(Math.floor(rawT / 2), totalReels - 1);
            const localT = rawT - reelIdx * 2;

            if (reelIdx !== currentReelIndex) {
              switchReel(reelIdx);
            }

            const curReel = reelList[reelIdx];
            if (!curReel) return;

            // Phase evaluation
            if (localT <= 1.0) {
              // BEAT: leaf / scrub
              const leaf = localT;
              if (railFill) railFill.style.transform = `scaleX(${leaf})`;
              if (railClock) railClock.textContent = formatTime(leaf * curReel.duration);
              if (cueLabel) cueLabel.textContent = 'Scroll to run the film';
              if (cueWrap) cueWrap.dataset.phase = 'invite';
            } else if (localT <= 1.55) {
              // BEAT: hold & live preview
              if (railFill) railFill.style.transform = 'scaleX(1)';
              if (railClock) railClock.textContent = formatTime(curReel.duration);
              if (cueLabel) cueLabel.textContent = 'Press play to watch it in full';
              if (cueWrap) cueWrap.dataset.phase = 'play';
            } else {
              // BEAT: slide transition to next
              const slideProgress = easeSlide((localT - 1.55) / 0.45);
              if (railFill) railFill.style.transform = `scaleX(${1 - slideProgress})`;
              if (cueLabel) cueLabel.textContent = 'Keep scrolling';
              if (cueWrap) cueWrap.dataset.phase = 'keep';
            }
          }
        }
      });
    }
  }

  /* ==========================================================================
     4. #SHORTS & #PERSONAL-EDITS 3D UNIVERSE SHIFT CARD FLIP TRANSITION
     Exact 1:1 match with user video recording:
     - 0.00 -> 0.14: Flat paper table, strips entrance, video previews on hover, dock says SHORTS
     - 0.14 -> 0.35: 3D perspective lift-off (rotate -4.5deg, rotateY 18deg, scale 0.72, borderRadius 26px, deep shadow)
     - 0.35 -> 0.48: Front face flips edge-on (rotateY 90deg, scale 0.62)
     - At 0.48: Exact turning point! Front hides, Back ("Off the clock") takes over at -90deg, dock switches to OFF THE CLOCK
     - 0.48 -> 0.62: Back face flips into view (-90deg -> 0deg, scale 0.72)
     - 0.62 -> 0.78: Expands fullscreen flat (scale 1, borderRadius 0px, shadow none)
     - 0.78 -> 1.00: Holds flat, seamlessly transitions into Personal Films (Deadlock, Reze, Silksong)
     ========================================================================== */
  function initShortsFlipAndPersonal() {
    const shortsRunway = document.getElementById('shorts');
    if (!shortsRunway) return;

    const faceShorts = shortsRunway.querySelector('[data-shift-face="shorts"]');
    const facePersonal = shortsRunway.querySelector('[data-shift-face="personal"]');
    const strips = shortsRunway.querySelectorAll('.light-table-module-scss-module__qu5a9G__strip');

    // Autoplay all strips videos muted loop
    shortsRunway.querySelectorAll('video').forEach((v) => {
      v.muted = true;
      v.loop = true;
      v.play().catch(() => { });
    });

    // Strip hover video play
    strips.forEach((strip) => {
      const video = strip.querySelector('video');
      if (!video) return;

      strip.addEventListener('pointerenter', () => {
        strip.style.transform = 'translateY(-8px) scale(1.02)';
        strip.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.9, 0.3, 1)';
        video.muted = true;
        video.play().catch(() => { });
      });

      strip.addEventListener('pointerleave', () => {
        strip.style.transform = 'translateY(0) scale(1)';
        video.pause();
      });
    });

    // 3D Cover Flow Carousel for Client Projects (Reference Animation)
    const coverflowStage = shortsRunway.querySelector('#client-coverflow-stage');
    let cards = [];
    let activeIndex = 0;
    let updateCoverflow = function () { };
    let goToCard = function () { };
    let flipTl = null;

    if (coverflowStage) {
      cards = Array.from(coverflowStage.querySelectorAll('.client-coverflow-card'));
      const glow = shortsRunway.querySelector('#client-coverflow-glow');
      const dotsContainer = shortsRunway.querySelector('#client-coverflow-dots');
      const prevBtn = shortsRunway.querySelector('#client-projects-prev');
      const nextBtn = shortsRunway.querySelector('#client-projects-next');
      activeIndex = 0;

      updateCoverflow = function (newIndex) {
        if (cards.length === 0) return;
        activeIndex = (newIndex + cards.length) % cards.length;
        const isMobile = window.innerWidth <= 768;

        // Dynamic background tint matching selected card
        if (faceShorts) {
          faceShorts.setAttribute('data-active-card', String(activeIndex));
        }

        // Ambient glow color
        const activeCard = cards[activeIndex];
        const activeGlow = activeCard.getAttribute('data-glow') || 'rgba(225, 45, 45, 0.45)';
        if (glow) {
          glow.style.display = 'none';
        }

        // Update dots
        if (dotsContainer) {
          dotsContainer.querySelectorAll('.coverflow-dot').forEach((d, idx) => {
            d.classList.toggle('active', idx === activeIndex);
          });
        }

        cards.forEach((card, i) => {
          const offset = i - activeIndex;
          let transform = '';
          let opacity = 1;
          let zIndex = 1;
          let filter = 'none';
          let shadow = '0 15px 35px rgba(0,0,0,0.6)';

          card.classList.toggle('active-card', offset === 0);

          if (offset === 0) {
            transform = 'translate3d(0, 0, 100px) rotateY(0deg) scale(1.12)';
            zIndex = 10;
            opacity = 1;
            filter = 'brightness(1) saturate(1)';
            shadow = '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 45px ' + activeGlow;
          } else if (offset === -1) {
            const tx = isMobile ? -165 : -240;
            transform = `translate3d(${tx}px, 0, -40px) rotateY(32deg) scale(0.88)`;
            zIndex = 7;
            opacity = isMobile ? 0.45 : 0.65;
            filter = 'brightness(0.7) saturate(0.85)';
          } else if (offset === 1) {
            const tx = isMobile ? 165 : 240;
            transform = `translate3d(${tx}px, 0, -40px) rotateY(-32deg) scale(0.88)`;
            zIndex = 7;
            opacity = isMobile ? 0.45 : 0.65;
            filter = 'brightness(0.7) saturate(0.85)';
          } else if (offset < -1) {
            const tx = isMobile ? -230 : -420;
            transform = `translate3d(${tx}px, 0, -110px) rotateY(42deg) scale(0.76)`;
            zIndex = 4;
            opacity = 0.25;
            filter = 'brightness(0.45) saturate(0.7)';
          } else if (offset > 1) {
            const tx = isMobile ? 230 : 420;
            transform = `translate3d(${tx}px, 0, -110px) rotateY(-42deg) scale(0.76)`;
            zIndex = 4;
            opacity = 0.25;
            filter = 'brightness(0.45) saturate(0.7)';
          }

          card.style.transform = transform;
          card.style.opacity = opacity;
          card.style.zIndex = zIndex;
          if (!isCompactPerf) {
            card.style.filter = filter;
            card.style.boxShadow = shadow;
          } else {
            card.style.filter = 'none';
          }
        });
      };

      goToCard = function (targetIdx) {
        if (cards.length === 0) return;
        const clamped = Math.max(0, Math.min(cards.length - 1, targetIdx));
        updateCoverflow(clamped);
        if (flipTl && flipTl.scrollTrigger) {
          const st = flipTl.scrollTrigger;
          const cardProgressMap = [0.06, 0.21, 0.35, 0.52];
          const targetP = cardProgressMap[clamped] !== undefined ? cardProgressMap[clamped] : 0.06;
          const targetY = st.start + (st.end - st.start) * targetP;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      };

      // Populate dots
      if (dotsContainer) {
        dotsContainer.innerHTML = '';
        cards.forEach((_, idx) => {
          const dot = document.createElement('div');
          dot.className = 'coverflow-dot' + (idx === activeIndex ? ' active' : '');
          dot.addEventListener('click', () => goToCard(idx));
          dotsContainer.appendChild(dot);
        });
      }

      // Click card to activate
      cards.forEach((card, idx) => {
        card.addEventListener('click', (e) => {
          if (idx !== activeIndex) {
            e.preventDefault();
            goToCard(idx);
          }
        });
      });

      if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
          e.preventDefault();
          goToCard(activeIndex - 1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.preventDefault();
          goToCard(activeIndex + 1);
        });
      }

      // -------------------------------------------------------------
      // MOUSE WHEEL & TRACKPAD HORIZONTAL/VERTICAL SCROLL
      // -------------------------------------------------------------
      let isWheelThrottled = false;
      let wheelThrottleTimer = null;

      function handleCoverflowWheel(e) {
        const absX = Math.abs(e.deltaX);
        const absY = Math.abs(e.deltaY);
        // Only consume horizontal trackpad swipes so vertical scroll
        // drives the section docking and cards naturally on page scroll:
        if (absX > absY && absX > 15) {
          if (e.cancelable) e.preventDefault();
          if (!isWheelThrottled) {
            if (e.deltaX > 0) goToCard(activeIndex + 1);
            else goToCard(activeIndex - 1);
            isWheelThrottled = true;
            clearTimeout(wheelThrottleTimer);
            wheelThrottleTimer = setTimeout(() => { isWheelThrottled = false; }, 280);
          }
        }
      }

      coverflowStage.addEventListener('wheel', handleCoverflowWheel, { passive: false });

      const coverflowContainer = shortsRunway.querySelector('.client-coverflow-container') || faceShorts;
      if (coverflowContainer && coverflowContainer !== coverflowStage) {
        coverflowContainer.addEventListener('wheel', handleCoverflowWheel, { passive: false });
      }

      // Pointer / mouse drag swipe
      let startX = 0;
      let isPointerDown = false;
      coverflowStage.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a')) return;
        startX = e.clientX;
        isPointerDown = true;
        if (e.pointerType !== 'touch') {
          try { coverflowStage.setPointerCapture(e.pointerId); } catch (_) { }
        }
      });

      coverflowStage.addEventListener('pointerup', (e) => {
        if (!isPointerDown) return;
        isPointerDown = false;
        try { coverflowStage.releasePointerCapture(e.pointerId); } catch (_) { }
        const diff = e.clientX - startX;
        if (Math.abs(diff) > 35) {
          if (diff < 0) goToCard(activeIndex + 1);
          else goToCard(activeIndex - 1);
        }
      });

      coverflowStage.addEventListener('pointercancel', () => {
        isPointerDown = false;
      });

      // Keyboard navigation when hovering
      coverflowStage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') goToCard(activeIndex - 1);
        if (e.key === 'ArrowRight') goToCard(activeIndex + 1);
      });

      window.addEventListener('resize', () => updateCoverflow(activeIndex));
      updateCoverflow(activeIndex);
    }

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    if (!faceShorts || !facePersonal) return;

    // Set initial 3D states
    gsap.set(faceShorts, {
      transformOrigin: '50% 50%',
      transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(1)',
      borderRadius: '0px',
      boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
      autoAlpha: 1,
      zIndex: 3
    });

    gsap.set(facePersonal, {
      transformOrigin: '50% 50%',
      transform: 'perspective(1400px) rotate(0deg) rotateY(-90deg) scale(0.62)',
      borderRadius: '26px',
      boxShadow: '0 3.5rem 7rem rgba(2, 2, 6, 0.62)',
      autoAlpha: 0,
      zIndex: 4
    });

    const coverMedia = facePersonal.querySelector('.experimental-universe-module-scss-module__zLkruq__coverMedia');
    const coverTitle = facePersonal.querySelector('.experimental-universe-module-scss-module__zLkruq__coverTitle');
    const coverDesc = facePersonal.querySelector('.experimental-universe-module-scss-module__zLkruq__coverDescriptionGroup');

    if (coverMedia) gsap.set(coverMedia, { y: 20, opacity: 0.9 });
    if (coverTitle) gsap.set(coverTitle, { y: 15, opacity: 0.9 });

    flipTl = gsap.timeline({
      scrollTrigger: {
        trigger: shortsRunway,
        start: 'top top',
        end: 'bottom bottom',
        scrub: isCompactPerf ? 0.35 : 0.65,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (p < 0.70) {
            setDockState('SHORTS', false);
          } else {
            setDockState('OFF THE CLOCK', true);
          }

          // Section loads first, then on scrolling it smoothly advances through the cards:
          if (p <= 0.62 && cards.length > 0) {
            const targetCard = Math.min(cards.length - 1, Math.floor((p / 0.62) * cards.length));

            if (targetCard !== activeIndex) {
              updateCoverflow(targetCard);
            }
          }
        }
      }
    });

    // Phase 1: 0.00 -> 0.62 The section loads first, then on scrolling it scrolls through the cards
    flipTl.to({}, { duration: 0.62 }, 0);

    // Phase 2: 0.62 -> 0.70 Hold last card steady before 3D card lift-off
    flipTl.to({}, { duration: 0.08 }, 0.62);

    // Phase 3: 0.70 -> 0.82 Card lifts off and tilts into 3D perspective
    const shortsLiftProps = {
      transform: 'perspective(1400px) rotate(-4.5deg) rotateY(18deg) scale(0.72)',
      borderRadius: '26px',
      ease: 'power2.inOut',
      duration: 0.12
    };
    if (!isCompactPerf) shortsLiftProps.boxShadow = '0 3.5rem 7rem rgba(2, 2, 6, 0.62)';
    flipTl.to(faceShorts, shortsLiftProps, 0.70);

    // Phase 4: 0.82 -> 0.88 Front face flips edge-on (18deg -> 90deg)
    const shortsEdgeProps = {
      transform: 'perspective(1400px) rotate(0deg) rotateY(90deg) scale(0.62)',
      borderRadius: '26px',
      ease: 'power1.in',
      duration: 0.06
    };
    if (!isCompactPerf) shortsEdgeProps.boxShadow = '0 3.5rem 7rem rgba(2, 2, 6, 0.62)';
    flipTl.to(faceShorts, shortsEdgeProps, 0.82);

    // TURNING POINT at 0.88:
    flipTl.set(faceShorts, { autoAlpha: 0 }, 0.88);
    const personalStartProps = {
      autoAlpha: 1,
      transform: 'perspective(1400px) rotate(0deg) rotateY(-90deg) scale(0.62)',
      borderRadius: '26px'
    };
    if (!isCompactPerf) personalStartProps.boxShadow = '0 3.5rem 7rem rgba(2, 2, 6, 0.62)';
    flipTl.set(facePersonal, personalStartProps, 0.88);

    // Phase 5: 0.88 -> 0.94 Back face flips from -90deg into view (rotateY: -90deg -> 0deg)
    const personalFlipProps = {
      transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(0.72)',
      borderRadius: '26px',
      ease: 'power1.out',
      duration: 0.06
    };
    if (!isCompactPerf) personalFlipProps.boxShadow = '0 3.5rem 7rem rgba(2, 2, 6, 0.62)';
    flipTl.to(facePersonal, personalFlipProps, 0.88);

    if (coverMedia) {
      flipTl.to(coverMedia, { y: 0, opacity: 1, duration: 0.06 }, 0.88);
    }
    if (coverTitle) {
      flipTl.to(coverTitle, { y: 0, opacity: 1, duration: 0.06 }, 0.90);
    }

    // Phase 6: 0.94 -> 0.98 Expands fullscreen flat
    const personalExpandProps = {
      transform: 'perspective(1400px) rotate(0deg) rotateY(0deg) scale(1)',
      borderRadius: '0px',
      ease: 'power2.inOut',
      duration: 0.04
    };
    if (!isCompactPerf) personalExpandProps.boxShadow = '0 0 0 rgba(0, 0, 0, 0)';
    flipTl.to(facePersonal, personalExpandProps, 0.94);

    // Phase 7: 0.98 -> 1.00 Hold flat black before handing off to personal-films
    flipTl.to({}, { duration: 0.02 }, 0.98);
  }

  /* ==========================================================================
     6. #PERSONAL-FILMS SECTION (EXACT HORIZONTAL SCROLL GALLERY)
     Direct translation of Framer Motion useScroll & useTransform to GSAP ScrollTrigger:
     - Target: .scroll-container, Offset: start start -> end end
     - Total distance = (items.length - 1) * (ITEM_WIDTH + GAP)
     - Translate from translateX(0px) to translateX(-totalDistance)
     - Smooth curtain handoff to #clients
     ========================================================================== */
  function initPersonalFilms() {
    const section = document.getElementById('personal-films') || document.querySelector('.horizontal-scroll-gallery-section') || document.querySelector('.tokyo-horizontal-section');
    if (!section) return;

    const scrollContainer = section.querySelector('.scroll-container') || section.querySelector('.tokyo-scroll-container') || section;
    const gallery = section.querySelector('.gallery') || section.querySelector('.tokyo-gallery');
    const items = section.querySelectorAll('.gallery-item, .tokyo-gallery-item');
    if (!gallery || items.length === 0) return;

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    function getTotalDistance() {
      const isMobile = window.innerWidth <= 600;
      const itemWidth = items[0] && items[0].offsetWidth ? items[0].offsetWidth : (isMobile ? 280 : 400);
      const computedGap = parseFloat(window.getComputedStyle(gallery).gap) || (isMobile ? 15 : 30);
      return (items.length - 1) * (itemWidth + computedGap);
    }

    // Master ScrollTrigger scrubbing the gallery track horizontally
    const personalTl = gsap.timeline({
      scrollTrigger: {
        id: 'personal-films',
        trigger: scrollContainer,
        start: 'top top',
        end: 'bottom bottom',
        scrub: isCompactPerf ? 0.35 : 0.65,
        invalidateOnRefresh: true,
        onEnter: () => setDockState('DEMO PROJECTS', true),
        onEnterBack: () => setDockState('DEMO PROJECTS', true),
        onLeave: () => setDockState('CLIENTS', false),
        onUpdate: (self) => {
          if (self.isActive) {
            if (self.progress < 0.75) {
              setDockState('DEMO PROJECTS', true);
            } else {
              setDockState('CLIENTS', false);
            }
          }
        }
      }
    });

    // Phase 1: 0.00 -> 0.58 Scrub horizontal gallery track across all cards (ending with Haven centered)
    personalTl.to(
      gallery,
      {
        x: () => -getTotalDistance(),
        ease: 'none',
        duration: 0.58
      },
      0
    );

    // Phase 2: 0.58 -> 0.75 Complete rest & hold on final Card (Haven) before next section appears
    personalTl.to({}, { duration: 0.17 }, 0.58);

    // Phase 3: 0.75 -> 1.00 Hold flat while #clients curtain overlays it
    personalTl.to({}, { duration: 0.25 }, 0.75);
  }


  /* ==========================================================================
     7. #CLIENTS SECTION (CREATORS ROSTER & DUST CANVAS)
     Authentic Scrubbed Timeline Architecture (matching reference video & module 18132)
     ========================================================================== */
  function initClientsSection() {
    const clientsSection = document.getElementById('clients');
    if (!clientsSection) return;

    // Pin sticky stage on desktop (exact 1:1 with Suho reference)
    const isCompact = window.innerWidth < 1024;
    if (!isCompact) {
      clientsSection.setAttribute('data-stage', 'pinned');
    }

    // Ambient Dust Canvas (60 FPS particles)
    const dustCanvas = clientsSection.querySelector('.client-trust-module-scss-module__Quy3sa__dustCanvas') ||
      clientsSection.querySelector('[data-trust-dust]') ||
      clientsSection.querySelector('canvas');
    let dustController = null;
    if (dustCanvas) {
      dustController = initDustCanvas(dustCanvas);
    }

    // Split text into .trust-write-char spans for character write-in
    const writeTargets = clientsSection.querySelectorAll('[data-trust-write="true"]');
    writeTargets.forEach(el => {
      if (!el.querySelector('.trust-write-char')) {
        const text = el.textContent;
        el.innerHTML = text.split('').map(char => `<span class="trust-write-char" style="display:inline-block">${char === ' ' ? '&nbsp;' : char}</span>`).join('');
      }
    });

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const t = (isCompact ? 5.2 : 4) / 8.32;
    const writingScale = 1.181 / t;
    const extraUnits = 0.58 * (writingScale - 1);

    const creators = gsap.utils.toArray('[data-trust-creator]', clientsSection);
    const creatorVisuals = gsap.utils.toArray('[data-creator-visual]', clientsSection);
    const creatorProofs = gsap.utils.toArray('[data-creator-proof]', clientsSection);
    const trustStage = clientsSection.querySelector('[data-trust-stage]');
    const trustContext = gsap.utils.toArray('[data-trust-context]', clientsSection);
    const trustChars = gsap.utils.toArray('.trust-write-char', clientsSection);
    const trustWord = clientsSection.querySelector('[data-trust-word]');
    const additionalClients = clientsSection.querySelector('[data-additional-clients]');
    const secondaryRails = gsap.utils.toArray('[data-secondary-rail]', clientsSection);
    const contactCurtain = clientsSection.querySelector('[data-contact-curtain]');

    if (!trustStage || !trustWord || creators.length === 0) return;

    // Set initial phase states (animate direct GPU opacity/transform instead of CSS custom property)
    gsap.set(creators, { autoAlpha: 0 });
    creators.forEach((creator) => {
      const pImg = creator.querySelector('[data-creator-portrait] img');
      const pId = creator.querySelector('[data-creator-identity]');
      if (pImg) gsap.set(pImg, { opacity: 0 });
      if (pId) gsap.set(pId, { opacity: 0, y: 6 });
    });
    gsap.set(trustWord, { autoAlpha: 1, scale: 1 });
    gsap.set(trustContext, { autoAlpha: 1 });
    gsap.set(secondaryRails, { autoAlpha: 0 });
    if (contactCurtain) {
      gsap.set(contactCurtain, { clipPath: 'inset(100% 0% 0% 0%)' });
    }

    // Master Scroll-linked scrub timeline
    const masterTl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        id: 'clients',
        trigger: clientsSection,
        start: 'top top',
        end: 'bottom bottom',
        scrub: isCompactPerf ? 0.35 : 0.75,
        invalidateOnRefresh: true,
        onEnter: () => {
          clientsSection.dataset.entry = 'active';
          setDockState('CLIENTS', false);
        },
        onEnterBack: () => {
          clientsSection.dataset.entry = 'active';
          setDockState('CLIENTS', false);
        },
        onLeaveBack: () => {
          clientsSection.dataset.entry = 'waiting';
          setDockState('OFF THE CLOCK', true);
        },
        onLeave: () => {
          setDockState('ENQUIRE', false);
        }
      }
    });

    // Sub-timeline for sequenced card & text choreography
    const subTl = gsap.timeline({ defaults: { ease: 'none' } });

    // 1. Handwriting write-in animation (0.12s on masterTl)
    if (trustChars.length > 0) {
      gsap.set(trustChars, { autoAlpha: 0, yPercent: 46 });
      const writeTween = gsap.to(trustChars, {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.18 * writingScale,
        ease: 'power2.out',
        stagger: { amount: 0.4 * writingScale, from: 'start' }
      });
      masterTl.add(writeTween, 0.12);
    }

    // 2. Sequential creator reveal (0.76 + 0.48 * index in subTl)
    creators.forEach((creator, index) => {
      const startTime = 0.76 + 0.48 * index;
      const pImg = creator.querySelector('[data-creator-portrait] img');
      const pId = creator.querySelector('[data-creator-identity]');
      subTl.set(creator, { autoAlpha: 1 }, startTime);
      if (pImg) subTl.to(pImg, { opacity: 1, duration: 0.78, ease: 'none' }, startTime);
      if (pId) subTl.to(pId, { opacity: 1, y: 0, duration: 0.48, ease: 'none' }, startTime);
    });

    // 3. Transition to Watermark & Outward Drift (3.24s)
    const dustProgress = { value: 0 };
    const creatorFadeProps = {
      autoAlpha: 0.12,
      duration: 0.92,
      ease: 'power2.inOut',
      stagger: { amount: 0.18, from: 'center' }
    };
    if (!isCompactPerf) creatorFadeProps.filter = 'blur(8px)';
    subTl.to(creatorVisuals, creatorFadeProps, 3.24)
      .to(
        creators,
        {
          scale: 0.92,
          xPercent: (i) => creators[i]?.dataset.side === 'left' ? -12 : 12,
          duration: 1,
          ease: 'power2.inOut'
        },
        3.24
      )
      .to(
        creatorProofs,
        {
          scale: 1.06,
          duration: 0.52,
          ease: 'power2.out',
          stagger: { amount: 0.12, from: 'edges' }
        },
        3.28
      )
      .to(
        creatorProofs,
        {
          autoAlpha: 0,
          yPercent: -24,
          duration: 0.44,
          ease: 'power2.in',
          stagger: { amount: 0.12, from: 'edges' }
        },
        3.86
      )
      .to(
        trustContext,
        {
          autoAlpha: 0,
          yPercent: (i) => i === 0 ? -18 : 18,
          duration: 0.72,
          ease: 'power2.inOut'
        },
        3.66
      )
      .to(
        trustWord,
        {
          autoAlpha: 0.12,
          scale: 0.96,
          duration: 0.38,
          ease: 'power2.inOut'
        },
        3.4
      )
      .to(
        trustWord,
        {
          autoAlpha: 0.28,
          scale: 0.98,
          duration: 0.68,
          ease: 'power3.out'
        },
        3.78
      )
      .to(
        dustProgress,
        {
          value: 0.72,
          duration: 1.24,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (dustController && dustController.setProgress) {
              dustController.setProgress(dustProgress.value);
            }
          }
        },
        3.46
      )
      .to(
        creators,
        {
          autoAlpha: 0,
          duration: 0.38,
          ease: 'power2.in'
        },
        4.12
      );

    // 4. Secondary endless rails enter & activate ticker (4.18s)
    secondaryRails.forEach((rail) => {
      subTl.set(rail, { autoAlpha: 0 }, 4.18)
        .to(rail, { autoAlpha: 1, duration: isCompact ? 0.42 : 0.28, ease: 'power2.out' }, 4.18);
    });

    if (additionalClients) {
      subTl.set(additionalClients, { attr: { 'data-active': 'true' } }, 4.18)
        .set(additionalClients, { attr: { 'data-active': 'false' } }, 6.56);
    }

    // 5. Exit secondary rails & restore watermark (6.02s - 6.92s)
    subTl.to(
      secondaryRails,
      {
        autoAlpha: 0,
        duration: 0.36,
        ease: 'power2.in'
      },
      6.2
    )
      .to(
        trustWord,
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.72,
          ease: 'power3.out'
        },
        6.02
      )
      .to(
        dustProgress,
        {
          value: 1,
          duration: 0.92,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (dustController && dustController.setProgress) {
              dustController.setProgress(dustProgress.value);
            }
          }
        },
        5.82
      );

    // 6. Hold buffer (6.94s -> 8.55s): Holds #clients stable in final watermark state while #enquiry overlays it
    subTl.to({}, { duration: 1.6 }, 6.94);

    masterTl.add(subTl, extraUnits);
  }

  function initDustCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || 800);

    const particles = [];
    const count = 45;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.5 + 0.2,
        speedX: (Math.random() - 0.5) * 0.35,
        speedY: -Math.random() * 0.45 - 0.1
      });
    }

    let running = false;
    let rafId = null;
    function render() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 240, 255, ${p.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const obs = new IntersectionObserver((entries) => {
        const visible = entries.some(e => e.isIntersecting);
        if (visible && !running) {
          running = true;
          render();
        } else if (!visible && running) {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
        }
      }, { rootMargin: '150px' });
      obs.observe(canvas);
    } else {
      running = true;
      render();
    }

    window.addEventListener('resize', () => {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || 800;
    });

    return {
      setProgress: (val) => { },
      destroy: () => { running = false; }
    };
  }

  function initContactSection() {
    const contactSection = document.getElementById('contact');
    if (!contactSection) return;

    // Smooth scroll for footer links
    contactSection.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.length > 1) {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            if (window.lenis) {
              window.lenis.scrollTo(target, { offset: 0, duration: 1.2 });
            } else {
              target.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }
      });
    });

    // Footer Back To Top button
    const backToTopBtn = contactSection.querySelector('#footer-back-to-top') || document.getElementById('footer-back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.lenis) {
          window.lenis.scrollTo(0, { duration: 1.4 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    const skyCanvas = contactSection.querySelector('.ascii-night-module-scss-module__u1NTJW__canvas');
    if (skyCanvas) {
      initAsciiNightCanvas(skyCanvas);
    }

    // Client Mailing List / Enquiry Form handler to tech.buildoraa@gmail.com
    const enquiryForm = contactSection.querySelector('#buildora-enquiry-form') || contactSection.querySelector('.wilda-newsletter-form');
    if (enquiryForm) {
      enquiryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = enquiryForm.querySelector('#wilda-name');
        const emailInput = enquiryForm.querySelector('#wilda-email');
        const btn = enquiryForm.querySelector('.wilda-subscribe-btn');

        const name = (nameInput && nameInput.value.trim()) || 'Subscriber';
        const clientEmail = (emailInput && emailInput.value.trim()) || '';

        const subject = encodeURIComponent(`Mailing List Subscription from ${name} - Buildora Tech`);
        const body = encodeURIComponent(
          `Hello Buildora Tech Team,\n\nFirst Name: ${name}\nEmail: ${clientEmail}\n\nPlease add me to your newsletter and project updates!\n\n--\nSubmitted via Buildora Tech Portfolio`
        );

        if (btn) {
          btn.textContent = 'SUBSCRIBED! ✓';
          btn.style.borderColor = '#387aff';
          btn.style.color = '#387aff';
        }

        // Open pre-populated mail client directly to tech.buildoraa@gmail.com
        window.location.href = `mailto:tech.buildoraa@gmail.com?subject=${subject}&body=${body}`;
      });
    }
  }

  function initAsciiNightCanvas(canvas) {
    let isVisible = false;
    let starRafId = null;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        isVisible = e.isIntersecting;
        if (isVisible && !starRafId) {
          starRafId = requestAnimationFrame(renderStars);
        } else if (!isVisible && starRafId) {
          cancelAnimationFrame(starRafId);
          starRafId = null;
        }
      });
    }, { rootMargin: '200px' });
    observer.observe(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || 900);

    const asciiGlyphs = ['.', ':', '*', '+', '°', '·', '•'];
    const stars = [];
    const starCount = 80;

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        char: asciiGlyphs[Math.floor(Math.random() * asciiGlyphs.length)],
        size: Math.random() * 8 + 10,
        baseAlpha: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        phase: Math.random() * Math.PI * 2
      });
    }

    function renderStars() {
      if (!isVisible) {
        starRafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.twinkleSpeed;
        const currentAlpha = s.baseAlpha + Math.sin(s.phase) * 0.25;
        ctx.fillStyle = `rgba(180, 210, 255, ${Math.max(0.1, Math.min(1, currentAlpha))})`;
        ctx.font = `${s.size}px monospace`;
        ctx.fillText(s.char, s.x, s.y);
      }

      starRafId = requestAnimationFrame(renderStars);
    }

    window.addEventListener('resize', () => {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || 900;
    });
  }

  /* ==========================================================================
     9. FLOATING BOTTOM DOCK & FULLSCREEN MODAL
     ========================================================================== */
  function initFloatingDockAndModal() {
    const modal = document.getElementById('suho-primary-menu-modal');
    const backdrop = document.getElementById('suho-menu-backdrop');
    const closeBtn = document.getElementById('suho-menu-close-btn');
    const heroPill = document.getElementById('pill');
    const cardCurrentSection = document.getElementById('suho-card-menu-current-section');

    function openModal() {
      if (!modal) return;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (backdrop) backdrop.classList.add('is-open');
      if (heroPill) heroPill.classList.add('hide');
      if (cardCurrentSection) {
        cardCurrentSection.textContent = currentDockLabel || 'HOME';
      }
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (backdrop) backdrop.classList.remove('is-open');
      if (heroPill) heroPill.classList.remove('hide');
    }

    if (heroPill) {
      const burger = heroPill.querySelector('.burger') || heroPill;
      heroPill.addEventListener('click', (e) => {
        console.log('HERO PILL CLICKED!');
        e.preventDefault();
        e.stopPropagation();
        if (modal && modal.classList.contains('is-open')) {
          closeModal();
        } else {
          openModal();
        }
      });
    }

    const aboutMenuBtn = document.getElementById('about-nav-menu-toggle');
    if (aboutMenuBtn) {
      aboutMenuBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (modal && modal.classList.contains('is-open')) {
          closeModal();
        } else {
          openModal();
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeModal();
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
      });
    }

    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    // Close modal on link click and smooth scroll
    if (modal) {
      modal.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', (e) => {
          closeModal();
          const href = link.getAttribute('href');
          if (href && href.startsWith('#')) {
            const target = document.querySelector(href);
            if (target) {
              e.preventDefault();
              if (window.lenis) {
                window.lenis.scrollTo(target, { offset: 0, duration: 1.2 });
              } else {
                target.scrollIntoView({ behavior: 'smooth' });
              }
            }
          }
        });
      });
    }

    // Scroll spy for sections using ScrollTrigger
    const sectionConfig = [
      { id: 'hero', label: 'HOME', dark: false },
      { id: 'about', label: 'ABOUT', dark: false },
      { id: 'shorts', label: 'SHORTS', dark: false },
      { id: 'personal-edits', label: 'OFF THE CLOCK', dark: true },
      { id: 'clients', label: 'CLIENTS', dark: false },
      { id: 'enquiry', label: 'ENQUIRE', dark: false },
      { id: 'contact', label: 'CONTACT', dark: true }
    ];

    if (typeof ScrollTrigger !== 'undefined') {
      sectionConfig.forEach(item => {
        const el = document.getElementById(item.id);
        if (!el || item.id === 'about' || item.id === 'hero' || item.id === 'shorts' || item.id === 'personal-edits' || item.id === 'clients') return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => setDockState(item.label, item.dark),
          onEnterBack: () => setDockState(item.label, item.dark)
        });
      });
    }

    setDockState('HOME', true);
  }

})();


function initChipVideosAutoplay() {
  const videos = document.querySelectorAll('.about-reel-module-scss-module__ba9t6W__chip video');
  videos.forEach(v => {
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('loop', '');
    if (v.src && v.src.includes('suho-logo')) {
      if (!v._waveLoopBound) {
        v._waveLoopBound = true;
        v.addEventListener('timeupdate', () => {
          if (v.currentTime >= 1.42 || v.currentTime < 0.25) {
            v.currentTime = 0.25;
          }
        });
      }
    }
    v.play().catch(() => { });
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChipVideosAutoplay);
} else {
  initChipVideosAutoplay();
}
['click', 'touchstart', 'scroll'].forEach(evt => {
  window.addEventListener(evt, () => {
    initChipVideosAutoplay();
  }, { once: true, passive: true });
});

/* ==========================================================================
   BUILDORA DIRECT ENQUIRY FORM INTERACTION
   ========================================================================== */
function initDirectEnquiryForm() {
  const form = document.getElementById('buildora-page-enquiry-form');
  if (!form) return;

  const submitBtn = document.getElementById('cyber-form-submit');
  const labelSpan = submitBtn ? submitBtn.querySelector('span:first-child') : null;
  const originalLabel = labelSpan ? labelSpan.textContent : 'Send a message';

  let statusEl = form.querySelector('.contact-form-status');
  if (!statusEl) {
    statusEl = document.createElement('p');
    statusEl.className = 'contact-form-status';
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.style.cssText = 'margin: 0.75rem 0 0; font-size: 0.9rem; line-height: 1.45; display: none;';
    form.appendChild(statusEl);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('enquiry-client-name')?.value.trim() || 'Client / Founder';
    const email = document.getElementById('enquiry-client-email')?.value.trim() || '';
    const userSubject = document.getElementById('enquiry-client-subject')?.value.trim() || 'Client / Project Inquiry';
    const desc = document.getElementById('enquiry-client-desc')?.value.trim() || '';

    if (submitBtn) submitBtn.disabled = true;
    if (labelSpan) labelSpan.textContent = 'Sending...';
    statusEl.style.display = 'none';

    try {
      const response = await fetch('/api/send-enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          userSubject,
          subject: `[Buildora Inquiry] ${userSubject} — ${name}`,
          message: desc
        })
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to send message right now.');
      }

      form.reset();
      if (labelSpan) labelSpan.textContent = 'Message sent';
      statusEl.textContent = 'Message sent directly to tech.buildoraa@gmail.com.';
      statusEl.style.color = '#15803d';
      statusEl.style.display = 'block';
    } catch (err) {
      statusEl.textContent = (err && err.message) ? err.message : 'Could not send directly right now. Please email tech.buildoraa@gmail.com.';
      statusEl.style.color = '#b91c1c';
      statusEl.style.display = 'block';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      setTimeout(() => {
        if (labelSpan) labelSpan.textContent = originalLabel;
      }, 4000);
    }
  });
}

function initMeetingCard() {
  const cardRoot = document.getElementById('meeting-card-root');
  const cardToggle = document.getElementById('meeting-card-toggle');
  if (!cardRoot || !cardToggle) return;

  // Header accordion toggle
  cardToggle.addEventListener('click', (e) => {
    if (e.target.closest('.meeting-avatars-row')) return;
    cardRoot.classList.toggle('is-collapsed');
  });

  // Recording & AI Toggles
  const toggleRecording = document.getElementById('toggle-recording');
  const toggleAi = document.getElementById('toggle-ai');
  let isRecording = true;
  let isAi = true;

  if (toggleRecording) {
    toggleRecording.addEventListener('click', (e) => {
      e.stopPropagation();
      isRecording = !isRecording;
      toggleRecording.classList.toggle('is-active', isRecording);
      toggleRecording.setAttribute('aria-checked', isRecording ? 'true' : 'false');
      updateMeetingCta();
    });
  }

  if (toggleAi) {
    toggleAi.addEventListener('click', (e) => {
      e.stopPropagation();
      isAi = !isAi;
      toggleAi.classList.toggle('is-active', isAi);
      toggleAi.setAttribute('aria-checked', isAi ? 'true' : 'false');
      updateMeetingCta();
    });
  }

  // Attendance Choice buttons (Yes / No / Maybe)
  const choiceBtns = document.querySelectorAll('.meeting-choice-btn');
  let selectedChoice = 'Yes';
  choiceBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      choiceBtns.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      selectedChoice = btn.getAttribute('data-choice') || btn.textContent.trim();
      updateMeetingCta();
    });
  });

  // Interactive Date Picker
  const dateInput = document.getElementById('meeting-date-native');
  const dateDisplay = document.getElementById('meeting-display-date');
  let chosenDateText = 'This Week (Preferred)';

  if (dateInput && dateDisplay) {
    try {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
    } catch (err) { }

    dateInput.addEventListener('change', () => {
      if (dateInput.value) {
        const d = new Date(dateInput.value + 'T00:00:00');
        const options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
        chosenDateText = d.toLocaleDateString('en-US', options);
        dateDisplay.textContent = chosenDateText;
        updateMeetingCta();
      }
    });
  }

  // Dynamic CTA Link Generator
  const ctaBtn = document.getElementById('meeting-book-btn');
  function updateMeetingCta() {
    if (!ctaBtn) return;
    const subject = encodeURIComponent(`[Meeting Request] Technical Discovery Call · Buildora`);
    const body = encodeURIComponent(
      `BUILDORA ARCHITECTURE // DISCOVERY CALL REQUEST\n` +
      `===================================================\n\n` +
      `Meeting Topic: Technical Discovery with Buildora\n` +
      `Requested Date: ${chosenDateText}\n` +
      `Time Window: 1:30 PM – 2:00 PM\n` +
      `Platform: Google Meet (link will be dispatched)\n` +
      `Attendance Status: ${selectedChoice}\n` +
      `Recording: ${isRecording ? 'Enabled' : 'Disabled'}\n` +
      `AI Notes: ${isAi ? 'Enabled' : 'Disabled'}\n\n` +
      `Client Notes / Agenda:\n` +
      `[Please share brief agenda or goals for the call]\n\n` +
      `===================================================\n` +
      `Sent from Buildora Interactive Terminal.`
    );
    ctaBtn.href = `mailto:tech.buildoraa@gmail.com?subject=${subject}&body=${body}`;
  }

  updateMeetingCta();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initDirectEnquiryForm();
    initMeetingCard();
  });
} else {
  initDirectEnquiryForm();
  initMeetingCard();
}
