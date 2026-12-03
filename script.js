// ==================== BUILDORA TECH MASTER SCRIPT ====================

// ==================== ELEMENTS ====================
const preloader = document.querySelector('.preloader');
const preloaderImg = document.querySelector('.preloader__img');
const curtain = document.querySelector('.black-curtain_transition');
const menuButtons = document.querySelectorAll('.menu__button, .menu-toggle');
const navMobile = document.querySelector('.nav__mobile');
const headlineSet = document.querySelector('.headline-set');
const headlineWeb = document.querySelector('.headline-web');
const headlinePhoto = document.querySelector('.headline-photo');
const cursorCircle = document.querySelector('.cursor__circle');
const cursorImg = document.querySelector('.cursor__img');

// ==================== PRELOADER & ROUTE CURTAIN LIFECYCLE ====================
const wasNavigating = sessionStorage.getItem('bazil_navigating') === 'true';
sessionStorage.removeItem('bazil_navigating');

if (wasNavigating) {
  if (preloader) preloader.classList.add('hidden');
  if (curtain) {
    curtain.style.display = 'block';
    curtain.classList.remove('enter');
    curtain.classList.add('exit');
    setTimeout(() => {
      curtain.classList.remove('exit');
      curtain.style.display = 'none';
    }, 750);
  }
} else {
  if (preloader) {
    setTimeout(() => {
      if (preloaderImg) preloaderImg.classList.add('exit');
    }, 600);

    setTimeout(() => {
      preloader.classList.add('open');
    }, 700);

    setTimeout(() => {
      preloader.classList.add('hidden');
    }, 1500);
  }
}

// Browser Back / Forward Navigation Cache Handling
window.addEventListener('pageshow', (event) => {
  const isBackForward = event.persisted || (window.performance && window.performance.navigation && window.performance.navigation.type === 2);
  if (isBackForward) {
    if (preloader) preloader.classList.add('hidden');
    if (curtain) {
      curtain.classList.remove('enter');
      curtain.classList.add('exit');
      setTimeout(() => {
        curtain.classList.remove('exit');
        curtain.style.display = 'none';
      }, 750);
    }
    // Ensure document is not scroll locked
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
});

// ==================== HEADLINE HOVER STATES ====================
if (headlinePhoto && headlineSet) {
  headlinePhoto.addEventListener('mouseenter', () => {
    headlineSet.classList.remove('hover-web');
    headlineSet.classList.add('hover-photo');
  });
  headlinePhoto.addEventListener('mouseleave', () => {
    headlineSet.classList.remove('hover-photo');
  });
}

if (headlineWeb && headlineSet) {
  headlineWeb.addEventListener('mouseenter', () => {
    headlineSet.classList.remove('hover-photo');
    headlineSet.classList.add('hover-web');
  });
  headlineWeb.addEventListener('mouseleave', () => {
    headlineSet.classList.remove('hover-web');
  });
}

// ==================== CUSTOM CURSOR ====================
if (cursorCircle) {
  document.addEventListener('mousemove', (e) => {
    cursorCircle.style.left = `${e.clientX}px`;
    cursorCircle.style.top = `${e.clientY}px`;
  });
  if (headlineSet) {
    headlineSet.addEventListener('mouseenter', () => cursorCircle.classList.add('is-active'));
    headlineSet.addEventListener('mouseleave', () => cursorCircle.classList.remove('is-active'));
  }
}

// ==================== MOBILE MENU ====================
const allNavMobiles = document.querySelectorAll('.nav__mobile');

function toggleMobileMenu(forceState) {
  const btn = document.querySelector('.menu__button, .menu-toggle');
  const currentState = btn ? btn.classList.contains('is-active') : false;
  const newState = typeof forceState === 'boolean' ? forceState : !currentState;

  menuButtons.forEach(b => {
    b.classList.toggle('is-active', newState);
    b.setAttribute('aria-expanded', String(newState));
    const lines = b.querySelectorAll('.line');
    const closeIcon = b.querySelector('.close');
    if (lines.length) lines.forEach(l => l.style.display = newState ? 'none' : 'block');
    if (closeIcon) {
      closeIcon.style.display = newState ? 'block' : 'none';
      closeIcon.style.transform = newState ? 'translate3d(0, 0, 0) scale3d(1, 1, 1) rotate(0deg)' : '';
    }
  });

  allNavMobiles.forEach(nav => {
    nav.classList.toggle('is-active', newState);
    nav.style.display = newState ? 'flex' : 'none';
    nav.style.opacity = newState ? '1' : '0';
    nav.style.visibility = newState ? 'visible' : 'hidden';
    nav.style.pointerEvents = newState ? 'auto' : 'none';
    nav.style.transform = newState ? 'translate3d(0, 0, 0)' : 'translate3d(0, 900px, 0)';
    nav.setAttribute('aria-hidden', String(!newState));
  });

  if (newState) {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const firstLink = document.querySelector('.nav__mobile a');
    if (firstLink) firstLink.focus();
  } else {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
}

menuButtons.forEach(btn => {
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('role', 'button');
  btn.setAttribute('tabindex', '0');

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMobileMenu();
  });

  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMobileMenu();
    }
  });
});

allNavMobiles.forEach(nav => {
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggleMobileMenu(false);
    });
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const isMenuOpen = Array.from(allNavMobiles).some(n => n.classList.contains('is-active'));
    if (isMenuOpen) {
      toggleMobileMenu(false);
      const btn = document.querySelector('.menu__button, .menu-toggle');
      if (btn) btn.focus();
    }
  }
});

// ==================== ROUTE TRANSITIONS ====================
document.querySelectorAll('a[href^="/"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const href = link.getAttribute('href');
    if (!href || href === '#' || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    // Check if target is same page hash or same URL
    const targetUrl = new URL(link.href, location.origin);
    if (targetUrl.pathname === location.pathname && targetUrl.search === location.search) return;

    event.preventDefault();
    sessionStorage.setItem('bazil_navigating', 'true');

    if (curtain) {
      curtain.style.display = 'block';
      curtain.classList.remove('exit');
      curtain.classList.add('enter');
      setTimeout(() => {
        location.href = link.href;
      }, 700);
    } else {
      location.href = link.href;
    }
  });
});

// ==================== QUESTIONNAIRE FORM MODAL ====================
(function initQuestionnaireModal() {
  const formContainers = document.querySelectorAll('.form__container');
  if (formContainers.length === 0) return;

  const triggerSelectors = [
    '.open-form-cta',
    'a[href="#"][class*="cta"]',
    '.cta.is--ghost:not([href^="http"]):not([href^="mailto"])',
    '.cta.is--p-less',
    '.cta.is--reverse:not([href^="http"]):not([href^="mailto"])'
  ];

  function openModal() {
    formContainers.forEach(container => {
      container.classList.add('is-active');
      container.style.display = 'flex';
      const form = container.querySelector('form');
      if (form) {
        form.reset();
        // Set first step active
        const steps = container.querySelectorAll('.q');
        steps.forEach((q, i) => q.classList.toggle('is-active', i === 0));
        const progressFill = container.querySelector('#form-progress-fill');
        if (progressFill) progressFill.style.width = '20%';
        const done = container.querySelector('.w-form-done');
        if (done) done.style.display = 'none';
        const fail = container.querySelector('.w-form-fail');
        if (fail) fail.style.display = 'none';
        const unconf = container.querySelector('.w-form-unconfigured');
        if (unconf) unconf.style.display = 'none';
        form.style.display = 'block';
      }
    });
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }

  function closeModal() {
    formContainers.forEach(container => {
      container.classList.remove('is-active');
      container.style.display = 'none';
    });
    if (window.lenis && typeof window.lenis.start === 'function') {
      window.lenis.start();
    }
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  // Bind trigger buttons directly
  document.querySelectorAll(triggerSelectors.join(', ')).forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    });
  });

  // Global document click delegation for dynamically added or nested triggers
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.open-form-cta, [data-open-form]');
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    }
  });

  // ESC key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // Modal interactions
  formContainers.forEach(container => {
    // Close button (all close buttons inside container)
    container.querySelectorAll('.close-button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
      });
    });

    // Backdrop click
    container.addEventListener('click', (e) => {
      if (e.target === container || e.target.classList.contains('close-form-div')) {
        closeModal();
      }
    });

    // Stepper logic
    const steps = [
      container.querySelector('.q.is-1'),
      container.querySelector('.q.is-22, .q.is-2'),
      container.querySelector('.q.is-3'),
      container.querySelector('.q.is-44, .q.is-4'),
      container.querySelector('.q.is-55, .q.is-5')
    ].filter(Boolean);

    function showStep(idx) {
      steps.forEach((step, i) => {
        step.classList.toggle('is-active', i === idx);
      });
      const progressFill = container.querySelector('#form-progress-fill');
      if (progressFill && steps.length > 0) {
        const pct = Math.round(((idx + 1) / steps.length) * 100);
        progressFill.style.width = pct + '%';
      }
    }

    steps.forEach((step, idx) => {
      // Radio options click advances step
      const radioLabels = step.querySelectorAll('.radio__button.w-radio');
      radioLabels.forEach(label => {
        label.addEventListener('click', () => {
          radioLabels.forEach(l => l.classList.remove('is-selected'));
          label.classList.add('is-selected');
          const input = label.querySelector('input[type="radio"]');
          if (input) input.checked = true;

          // If step has next step, advance after short feedback
          if (idx < steps.length - 1) {
            setTimeout(() => {
              showStep(idx + 1);
            }, 200);
          }
        });
      });

      // Next/Continue button for text field steps (e.g. step 3 Project Budget)
      const nextBtn = step.querySelector('.btn-next-step, .next-step-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.preventDefault();
          if (idx < steps.length - 1) {
            showStep(idx + 1);
          }
        });
      }

      // Enter key in text input advances step (except in textarea)
      const stepInputs = step.querySelectorAll('input[type="text"]');
      stepInputs.forEach(inp => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (idx < steps.length - 1) {
              showStep(idx + 1);
            }
          }
        });
      });

      // Back buttons
      const backBtn = step.querySelector('.back-button');
      if (backBtn && idx > 0) {
        backBtn.addEventListener('click', (e) => {
          e.preventDefault();
          showStep(idx - 1);
        });
      }
    });

    // Form submit handling
    const form = container.querySelector('form');
    const doneBox = container.querySelector('.w-form-done');
    const failBox = container.querySelector('.w-form-fail');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const rawAction = form.getAttribute('action');
        const hasActionUrl = rawAction && rawAction !== '#' && !rawAction.startsWith('javascript:') && (rawAction.startsWith('http://') || rawAction.startsWith('https://') || rawAction.startsWith('/api/'));
        const endpoint = window.BUILDORA_FORM_ENDPOINT || (hasActionUrl ? rawAction : '/api/send-enquiry');

        // Collect all form values
        const need = form.querySelector('input[name="Need"]:checked')?.value || 'Not specified';
        const deadline = form.querySelector('input[name="Deadline"]:checked')?.value || 'Not specified';
        const budget = form.querySelector('#Project-Budget')?.value || 'Not specified';
        const source = form.querySelector('input[name="Source"]:checked')?.value || 'Not specified';
        const name = form.querySelector('#Full-Name')?.value.trim() || '';
        const company = form.querySelector('#Company-Name')?.value.trim() || '';
        const email = form.querySelector('#Email-Address')?.value.trim() || '';
        const phone = form.querySelector('#Phone-Number')?.value.trim() || '';
        const message = form.querySelector('#Project-Message')?.value.trim() || '';

        const submitBtn = form.querySelector('input[type="submit"]');
        const origVal = submitBtn ? submitBtn.value : 'Send';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.value = 'Sending...';
        }

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name,
              company: company || 'N/A',
              email,
              phone: phone || 'N/A',
              need,
              deadline,
              budget,
              source,
              message,
              subject: `[Buildora Project Enquiry] ${name || 'New Client'} (${need})`
            })
          });

          const result = await response.json().catch(() => ({}));
          if (response.ok && result.success) {
            form.style.display = 'none';
            if (failBox) failBox.style.display = 'none';
            if (doneBox) {
              doneBox.style.display = 'block';
              const doneClose = doneBox.querySelector('.close-button');
              if (doneClose) doneClose.addEventListener('click', (ev) => { ev.preventDefault(); closeModal(); });
            }
          } else {
            throw new Error(result.message || `Submission failed with status: ${response.status}`);
          }
        } catch (err) {
          form.style.display = 'none';
          if (doneBox) doneBox.style.display = 'none';
          if (failBox) {
            failBox.style.display = 'block';
            const detail = (err && err.message) ? `<p style="margin:0 0 0.5rem;">${err.message}</p>` : '';
            failBox.innerHTML = `
              <div class="error__txt">
                ${detail}
                Please contact us directly at:
                <a href="mailto:tech.buildoraa@gmail.com?subject=Project%20Enquiry%20-%20Buildora%20Tech" class="error__txt" style="text-decoration: underline; font-weight: bold; margin-left: 4px;">tech.buildoraa@gmail.com</a>
              </div>
            `;
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.value = origVal;
          }
        }
      });
    }
  });
})();

// ==================== LOOK BOOK CMS FILTERS ====================
(function initLookBookFilters() {
  const filterContainer = document.querySelector('.filters_component');
  const items = document.querySelectorAll('.lookbook_item');
  if (!filterContainer || items.length === 0) return;

  const radioLabels = filterContainer.querySelectorAll('.lookbook_radio');
  const radioInputs = filterContainer.querySelectorAll('input[type="radio"][name="radio"]');
  const resetBtn = filterContainer.querySelector('.reset-link, a[fs-cmsfilter-element="reset"]');

  let activeCategory = 'all';

  function applyFilter(cat) {
    activeCategory = cat ? cat.toLowerCase() : 'all';
    items.forEach(item => {
      const catEl = item.querySelector('.lookbook_category');
      const itemCat = catEl ? catEl.textContent.trim().toLowerCase() : '';
      if (activeCategory === 'all' || itemCat === activeCategory) {
        item.classList.remove('is-hidden');
      } else {
        item.classList.add('is-hidden');
      }
    });

    radioLabels.forEach(lbl => {
      const span = lbl.querySelector('.lookbook_radio-text');
      const text = span ? span.textContent.trim().toLowerCase() : '';
      const input = lbl.querySelector('input[type="radio"]');
      if (text === activeCategory) {
        if (span) span.classList.add('is-active');
        lbl.classList.add('is-active');
        if (input) input.checked = true;
      } else {
        if (span) span.classList.remove('is-active');
        lbl.classList.remove('is-active');
        if (input) input.checked = false;
      }
    });
  }

  radioLabels.forEach(lbl => {
    lbl.addEventListener('click', (e) => {
      e.preventDefault();
      const span = lbl.querySelector('.lookbook_radio-text');
      const cat = span ? span.textContent.trim().toLowerCase() : '';
      if (activeCategory === cat) {
        applyFilter('all');
      } else {
        applyFilter(cat);
      }
    });
  });

  radioInputs.forEach(input => {
    input.addEventListener('change', () => {
      const lbl = input.closest('.lookbook_radio');
      const span = lbl ? lbl.querySelector('.lookbook_radio-text') : null;
      const cat = span ? span.textContent.trim().toLowerCase() : '';
      applyFilter(cat);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      applyFilter('all');
    });
  }
})();

// ==================== PHOTOS CATEGORY FILTER & LIGHTBOX ====================
(function initPhotosPage() {
  const slides = document.querySelectorAll('.photos-slide');
  const collectionsLinks = document.querySelectorAll('.collections-link');
  if (slides.length === 0) return;

  // 1. Dynamic Category Filtering for album cards
  collectionsLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      // If it's a gallery filter link or /photos
      if (href && (href.startsWith('/galerie') || href === '/photos' || href.endsWith('/photos'))) {
        e.preventDefault();
        collectionsLinks.forEach(l => l.classList.remove('w--current'));
        link.classList.add('w--current');

        const filterName = link.textContent.trim().toLowerCase();
        slides.forEach(slide => {
          const catEl = slide.querySelector('.heading-xs.is--collection');
          const slideCat = catEl ? catEl.textContent.trim().toLowerCase() : '';
          if (filterName === 'all' || filterName === 'toutes' || filterName === 'tous' || slideCat === filterName) {
            slide.classList.remove('is-hidden');
          } else {
            slide.classList.add('is-hidden');
          }
        });
      }
    });
  });

  // Note: Album cards (a.photos__single--link) navigate directly to each album's route
  // without lightbox interception, allowing complete reference photo galleries to be explored.
})();

// ==================== DESIGN PAGE FLOATING CARDS & LIGHTBOX ====================
const webpageCards = document.querySelectorAll('.webpages__container');
const headlineGroove = document.querySelector('.headline-groove');
const secondHeadline = document.querySelector('.hero__headline.is--last');

let currentGrooveWidth = 0;
let currentH2Opacity = 0;
let targetGrooveWidth = 0;
let targetH2Opacity = 0;
let animFrameId = null;

function computeScrollTargets() {
  if (!headlineGroove || !secondHeadline) return;
  const scrollY = window.scrollY || window.pageYOffset;
  const vh = window.innerHeight;

  const grooveRect = headlineGroove.getBoundingClientRect();
  const grooveDocTop = grooveRect.top + scrollY;
  const grooveHeight = headlineGroove.offsetHeight || 4;

  const totalTravel = vh + grooveHeight;
  const progress = Math.max(0, Math.min(1, (scrollY + vh - grooveDocTop) / totalTravel));

  if (progress <= 0.25) {
    targetGrooveWidth = 0;
  } else if (progress >= 0.45) {
    targetGrooveWidth = 105;
  } else {
    targetGrooveWidth = ((progress - 0.25) / 0.20) * 105;
  }

  if (progress <= 0.50) {
    targetH2Opacity = 0;
  } else if (progress >= 0.65) {
    targetH2Opacity = 1;
  } else {
    targetH2Opacity = (progress - 0.50) / 0.15;
  }
}

function renderSmoothedScroll() {
  if (!headlineGroove || !secondHeadline) return;

  const diffWidth = targetGrooveWidth - currentGrooveWidth;
  const diffOpacity = targetH2Opacity - currentH2Opacity;

  if (Math.abs(diffWidth) > 0.001 || Math.abs(diffOpacity) > 0.0001) {
    currentGrooveWidth += diffWidth * 0.5;
    currentH2Opacity += diffOpacity * 0.5;

    headlineGroove.style.width = `${currentGrooveWidth.toFixed(4)}%`;
    secondHeadline.style.opacity = currentH2Opacity.toFixed(4);

    animFrameId = requestAnimationFrame(renderSmoothedScroll);
  } else {
    currentGrooveWidth = targetGrooveWidth;
    currentH2Opacity = targetH2Opacity;
    headlineGroove.style.width = `${currentGrooveWidth.toFixed(4)}%`;
    secondHeadline.style.opacity = currentH2Opacity.toFixed(4);
    animFrameId = null;
  }
}

function updateMainTextScroll(instant = false) {
  if (!headlineGroove || !secondHeadline) return;
  computeScrollTargets();
  if (instant) {
    currentGrooveWidth = targetGrooveWidth;
    currentH2Opacity = targetH2Opacity;
    headlineGroove.style.width = `${currentGrooveWidth.toFixed(4)}%`;
    secondHeadline.style.opacity = currentH2Opacity.toFixed(4);
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  } else {
    if (!animFrameId) {
      animFrameId = requestAnimationFrame(renderSmoothedScroll);
    }
  }
}

if (webpageCards.length > 0 || headlineGroove) {
  const cardFactors = [0.234, 0.156, 0.078, 0, 0.078, 0.156, 0.234];
  let ticking = false;

  function onScrollUpdate() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (webpageCards.length > 0) {
      webpageCards.forEach((card, idx) => {
        const factor = cardFactors[idx] || 0;
        const translateY = scrollY * factor;
        card.style.transform = `translate3d(0, ${translateY}px, 0)`;
      });
    }
    updateMainTextScroll(false);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScrollUpdate);
      ticking = true;
    }
  }, { passive: true });

  updateMainTextScroll(true);
}

// ==================== UNIVERSAL LIGHTBOX WITH SWIPE & DRAG ====================
function initUniversalLightbox() {
  const DESIGN_LIGHTBOX_ITEMS = [
    { src: '/assets/img/Lightbox-01.webp', caption: 'Shirley Souagnon — Responsive Website' },
    { src: '/assets/img/Lightbox-02.webp', caption: 'Zeb — Artistic Portfolio' },
    { src: '/assets/img/Lightbox-03.jpg', caption: 'Barbès Comedy Club — Web Design' },
    { src: '/assets/img/Lightbox-04.webp', caption: 'VHS Entertainment — Production Studio' },
    { src: '/assets/img/Lightbox-05.webp', caption: 'Alexis Le Rossignol — Stand-up Show' },
    { src: '/assets/img/Lightbox-06.webp', caption: 'Estaly — Financial Tech Platform' },
    { src: '/assets/img/Lightbox-07.webp', caption: 'Kolecto — SaaS Website & Ads' }
  ];

  // Detect triggers on current page
  const designCards = document.querySelectorAll('.webpages__container');
  const galleryLinks = document.querySelectorAll('a.galerie__lightbox, a.w-lightbox');

  if (designCards.length === 0 && galleryLinks.length === 0) return;

  // Build items array
  let lightboxItems = [];
  let triggerElements = [];

  if (designCards.length > 0) {
    lightboxItems = DESIGN_LIGHTBOX_ITEMS;
    triggerElements = Array.from(designCards);
  } else if (galleryLinks.length > 0) {
    triggerElements = Array.from(galleryLinks);
    lightboxItems = triggerElements.map(el => {
      let src = '';
      let caption = '';

      // Check for Webflow JSON data
      const jsonScript = el.querySelector('script.w-json');
      if (jsonScript) {
        try {
          const data = JSON.parse(jsonScript.textContent);
          if (data && data.items && data.items.length > 0) {
            src = data.items[0].url || data.items[0].src || '';
            caption = data.items[0].caption || '';
          }
        } catch (err) {
          // fallback
        }
      }

      if (!src) {
        const img = el.querySelector('img');
        if (img) {
          src = img.currentSrc || img.src || img.getAttribute('src') || '';
          caption = caption || img.alt || '';
        }
      }

      return { src, caption };
    });
  }

  // Ensure backdrop exists
  let backdrop = document.querySelector('.w-lightbox-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'w-lightbox-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.style.display = 'none';
    backdrop.innerHTML = `
      <div class="w-lightbox-container">
        <div class="w-lightbox-content">
          <div class="w-lightbox-view">
            <div class="w-lightbox-frame">
              <figure class="w-lightbox-figure">
                <img class="w-lightbox-img" src="" alt="Gallery Image" draggable="false">
                <figcaption class="w-lightbox-caption"></figcaption>
              </figure>
            </div>
          </div>
          <button type="button" class="w-lightbox-control w-lightbox-left" aria-label="Previous image"></button>
          <button type="button" class="w-lightbox-control w-lightbox-right" aria-label="Next image"></button>
          <button type="button" class="w-lightbox-control w-lightbox-close" aria-label="Close lightbox"></button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
  }

  const lbImg = backdrop.querySelector('.w-lightbox-img');
  const lbCaption = backdrop.querySelector('.w-lightbox-caption');
  const lbClose = backdrop.querySelector('.w-lightbox-close');
  const lbLeft = backdrop.querySelector('.w-lightbox-left');
  const lbRight = backdrop.querySelector('.w-lightbox-right');

  let currentLbIndex = 0;

  function renderItem(index) {
    if (!lbImg || lightboxItems.length === 0) return;
    currentLbIndex = (index + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[currentLbIndex];
    lbImg.style.opacity = '0';
    lbImg.style.transform = 'scale(0.96)';

    setTimeout(() => {
      lbImg.src = item.src;
      if (lbCaption) lbCaption.textContent = item.caption || '';
      lbImg.onload = () => {
        lbImg.style.opacity = '1';
        lbImg.style.transform = 'scale(1)';
      };
      // fallback if cached
      requestAnimationFrame(() => {
        lbImg.style.opacity = '1';
        lbImg.style.transform = 'scale(1)';
      });
    }, 80);
  }

  function openLightbox(index) {
    if (!backdrop) return;
    renderItem(index);
    backdrop.style.display = 'flex';
    backdrop.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      backdrop.classList.add('open');
      backdrop.style.opacity = '1';
    });
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const allBackdrops = document.querySelectorAll('.w-lightbox-backdrop');
    allBackdrops.forEach(b => {
      b.style.opacity = '0';
      b.classList.remove('open');
      b.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        b.style.display = 'none';
        const img = b.querySelector('.w-lightbox-img, img');
        if (img) img.src = '';
      }, 300);
    });
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  // Attach trigger clicks with capture phase to prevent competing Webflow lightbox spawning
  triggerElements.forEach((trigger, idx) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openLightbox(idx);
    }, { capture: true });
  });

  // Attach close handlers (both direct and delegated on backdrop)
  backdrop.querySelectorAll('.w-lightbox-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      closeLightbox();
    }, { capture: true });
  });

  if (lbLeft) lbLeft.addEventListener('click', (e) => { e.stopPropagation(); renderItem(currentLbIndex - 1); });
  if (lbRight) lbRight.addEventListener('click', (e) => { e.stopPropagation(); renderItem(currentLbIndex + 1); });

  // Backdrop click closes lightbox when clicking background or frame
  backdrop.addEventListener('click', (e) => {
    if (e.target.closest('.w-lightbox-close')) {
      closeLightbox();
      return;
    }
    if (
      e.target === backdrop ||
      e.target.classList.contains('w-lightbox-container') ||
      e.target.classList.contains('w-lightbox-view') ||
      e.target.classList.contains('w-lightbox-frame')
    ) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    const isAnyOpen = Array.from(document.querySelectorAll('.w-lightbox-backdrop')).some(
      b => b.classList.contains('open') || (b.style.display && b.style.display !== 'none')
    );
    if (!isAnyOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      renderItem(currentLbIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      renderItem(currentLbIndex - 1);
    }
  });

  // Touch Swipe Gesture Support
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;

  backdrop.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchEndX = touchStartX;
      touchEndY = touchStartY;
    }
  }, { passive: true });

  backdrop.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1) {
      touchEndX = e.touches[0].clientX;
      touchEndY = e.touches[0].clientY;
      const diffX = touchEndX - touchStartX;
      if (Math.abs(diffX) > 20 && lbImg) {
        lbImg.style.transform = `translateX(${diffX * 0.4}px)`;
      }
    }
  }, { passive: true });

  backdrop.addEventListener('touchend', (e) => {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    if (lbImg) lbImg.style.transform = 'scale(1)';

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        renderItem(currentLbIndex + 1);
      } else {
        renderItem(currentLbIndex - 1);
      }
    } else if (deltaY > 80 && Math.abs(deltaY) > Math.abs(deltaX)) {
      closeLightbox();
    }
  }, { passive: true });

  // Mouse Drag Support on Desktop
  let isDragging = false;
  let mouseStartX = 0;
  let mouseDiffX = 0;

  if (lbImg) {
    lbImg.addEventListener('mousedown', (e) => {
      isDragging = true;
      mouseStartX = e.clientX;
      mouseDiffX = 0;
      lbImg.style.transition = 'none';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging || !lbImg) return;
      mouseDiffX = e.clientX - mouseStartX;
      lbImg.style.transform = `translateX(${mouseDiffX * 0.5}px)`;
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging || !lbImg) return;
      isDragging = false;
      lbImg.style.transition = 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease';
      lbImg.style.transform = 'scale(1)';
      if (mouseDiffX < -50) {
        renderItem(currentLbIndex + 1);
      } else if (mouseDiffX > 50) {
        renderItem(currentLbIndex - 1);
      }
      mouseDiffX = 0;
    });
  }
}

initUniversalLightbox();

// ==================== SPLIDE PROJECTS CAROUSEL ====================
function initSplideCarousel() {
  const splideEl = document.querySelector('.splide#splide01') || document.querySelector('.splide');
  if (!splideEl || typeof Splide === 'undefined') return;

  const splide = new Splide(splideEl, {
    perPage: 3,
    perMove: 1,
    focus: 0,
    type: 'loop',
    gap: '4.44em',
    arrows: false,
    pagination: 'slider',
    speed: 1000,
    dragAngleThreshold: 60,
    autoWidth: false,
    rewind: true,
    rewindSpeed: 1000,
    waitForTransition: false,
    updateOnMove: true,
    trimSpace: false,
    breakpoints: {
      1200: { perPage: 2 },
      767: { perPage: 1 }
    }
  });

  splide.mount();

  const nextBtns = document.querySelectorAll('.next-splide');
  const prevBtns = document.querySelectorAll('.prev-splide');

  nextBtns.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); splide.go('>'); }));
  prevBtns.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); splide.go('<'); }));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSplideCarousel);
} else {
  initSplideCarousel();
}

// ==================== SMWYG MARQUEE ANIMATION ====================
(function initSmwygMarquee() {
  const smwygSection = document.querySelector('.section.is--smwyg');
  if (!smwygSection) return;

  const row1 = smwygSection.querySelector('.super-text.first');
  const row2 = smwygSection.querySelector('.super-text.second');
  if (!row1 || !row2) return;

  const SMOOTHING = 0.5;
  const TRANSLATE_RANGE = 3.5889;

  let currentRow1 = 0;
  let currentRow2 = 0;
  let rafId = null;

  function updateMarquee() {
    const vh = window.innerHeight;
    const rect = smwygSection.getBoundingClientRect();
    const sectionDocTop = window.scrollY + rect.top;
    const sectionHeight = rect.height;

    const progress = (window.scrollY + vh - sectionDocTop) / (vh + sectionHeight);
    const clampedProgress = Math.max(0, Math.min(1, progress));

    const targetRow1 = clampedProgress * TRANSLATE_RANGE;
    const targetRow2 = -clampedProgress * TRANSLATE_RANGE;

    currentRow1 += (targetRow1 - currentRow1) * SMOOTHING;
    currentRow2 += (targetRow2 - currentRow2) * SMOOTHING;

    row1.style.transform = `translate3d(${currentRow1}%, 0px, 0px)`;
    row2.style.transform = `translate3d(${currentRow2}%, 0px, 0px)`;

    rafId = requestAnimationFrame(updateMarquee);
  }

  rafId = requestAnimationFrame(updateMarquee);

  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
})();

// ==================== FAQ ACCORDION ====================
(function initFaq() {
  document.querySelectorAll('.faq__single').forEach(faq => {
    const question = faq.querySelector('.faq__question');
    const answer = faq.querySelector('.faq__answer');
    const arrow = faq.querySelector('.faq__arrow');
    if (!question || !answer) return;

    answer.style.transition = 'opacity 0.35s ease, transform 0.35s ease, max-height 0.35s ease';
    if (arrow) arrow.style.transition = 'transform 0.35s ease';

    let isOpen = false;

    question.addEventListener('click', () => {
      isOpen = !isOpen;
      if (isOpen) {
        answer.style.display = 'block';
        requestAnimationFrame(() => {
          answer.style.opacity = '1';
          answer.style.transform = 'translate3d(0, 0, 0)';
          if (arrow) arrow.style.transform = 'rotate(90deg)';
        });
      } else {
        answer.style.opacity = '0';
        answer.style.transform = 'translate3d(0, -1em, 0)';
        if (arrow) arrow.style.transform = 'rotate(0deg)';
        setTimeout(() => {
          if (!isOpen) answer.style.display = 'none';
        }, 350);
      }
    });
  });
})();

// ==================== TESTIMONIALS SLIDER ====================
(function initTestimonials() {
  const slider = document.querySelector('.testimonial__slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.testimonial__slide');
  const leftArrow = slider.querySelector('.slider__arrow.left');
  const rightArrow = slider.querySelector('.slider__arrow.right');
  const dots = slider.querySelectorAll('.w-slider-dot');

  if (slides.length === 0) return;
  let currentIndex = 0;

  function updateSlider() {
    slides.forEach((slide, idx) => {
      if (idx === currentIndex) {
        slide.style.opacity = '1';
        slide.style.visibility = 'visible';
        slide.style.transform = 'translateX(0px)';
        slide.removeAttribute('aria-hidden');
      } else {
        slide.style.opacity = '0';
        slide.style.visibility = 'hidden';
        slide.style.transform = idx < currentIndex ? 'translateX(-100%)' : 'translateX(100%)';
        slide.setAttribute('aria-hidden', 'true');
      }
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('w-active', idx === currentIndex);
      dot.setAttribute('aria-pressed', String(idx === currentIndex));
    });
  }

  if (leftArrow) leftArrow.addEventListener('click', () => {
    currentIndex = (currentIndex > 0) ? currentIndex - 1 : slides.length - 1;
    updateSlider();
  });

  if (rightArrow) rightArrow.addEventListener('click', () => {
    currentIndex = (currentIndex < slides.length - 1) ? currentIndex + 1 : 0;
    updateSlider();
  });

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      currentIndex = idx;
      updateSlider();
    });
  });

  slides.forEach((slide, idx) => {
    slide.style.transition = 'opacity 0.4s ease, transform 0.4s ease, visibility 0.4s';
    slide.style.position = idx === 0 ? 'relative' : 'absolute';
    slide.style.top = '0';
    slide.style.left = '0';
    slide.style.width = '100%';
  });

  updateSlider();
})();

// ==================== HOMEPAGE HERO REFERENCE LOGIC ====================
(function initHomepageHero() {
  const heroRef = document.querySelector('.hero-ref');
  if (!heroRef) return;

  // Staggered reveal lifecycle
  function triggerReveal() {
    heroRef.classList.remove('hero-anim-init');
    setTimeout(() => {
      heroRef.classList.add('hero-revealed');
    }, 900);
  }

  const preloader = document.querySelector('.preloader');
  if (preloader && !preloader.classList.contains('hidden')) {
    setTimeout(triggerReveal, 1000);
  } else {
    setTimeout(triggerReveal, 150);
  }

  // Smooth scroll for in-page anchors (e.g. #projects)
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId !== '#' && !link.classList.contains('open-form-cta') && !link.hasAttribute('data-open-form')) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Headline Solid/Outline Hover Interaction
  const headlineWrap = document.querySelector('.hero-ref-headline-wrap');
  const line1 = document.querySelector('.hero-ref-headline-1');
  const line2 = document.querySelector('.hero-ref-headline-2');
  const cursorCircle = document.querySelector('.cursor__circle');
  const cursorImg = document.querySelector('.cursor__img');

  if (headlineWrap && line1 && line2) {
    line1.addEventListener('mouseenter', () => {
      headlineWrap.classList.add('hover-line-1');
      headlineWrap.classList.remove('hover-line-2');
    });
    line1.addEventListener('mouseleave', () => {
      headlineWrap.classList.remove('hover-line-1');
    });

    line2.addEventListener('mouseenter', () => {
      headlineWrap.classList.add('hover-line-2');
      headlineWrap.classList.remove('hover-line-1');
    });
    line2.addEventListener('mouseleave', () => {
      headlineWrap.classList.remove('hover-line-2');
    });
  }

  // Custom Cursor on Headline
  const headlines = document.querySelectorAll('.hero-ref-headline');
  headlines.forEach(hl => {
    hl.addEventListener('mouseenter', () => {
      if (cursorCircle) cursorCircle.classList.add('is--larger', 'shadow');
      if (cursorImg) cursorImg.classList.add('is--visible');
    });
    hl.addEventListener('mouseleave', () => {
      if (cursorCircle) cursorCircle.classList.remove('is--larger', 'shadow');
      if (cursorImg) cursorImg.classList.remove('is--visible');
    });
  });

  // Restrained Pointer Parallax for 3D Glass Loop
  const glassWrap = document.querySelector('.hero-glass-loop-wrap');
  if (glassWrap && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let rafId = null;

    window.addEventListener('mousemove', (e) => {
      const normX = (e.clientX / window.innerWidth) - 0.5;
      const normY = (e.clientY / window.innerHeight) - 0.5;
      targetX = normX * -14;
      targetY = normY * -10;
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    }, { passive: true });

    function updateParallax() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      glassWrap.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.08 || Math.abs(targetY - currentY) > 0.08) {
        rafId = requestAnimationFrame(updateParallax);
      } else {
        rafId = null;
      }
    }
  }

  // Hero section is in normal document flow and ALWAYS visible
  const heroElem = document.getElementById('hero');
  if (heroElem) {
    heroElem.style.visibility = 'visible';
    heroElem.style.opacity = '1';
  }
})();

