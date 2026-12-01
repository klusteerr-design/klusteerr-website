/* ==========================================================================
   KLUSTEERR WEBSITE INTERACTION ENGINE
   ========================================================================== */

import './style.css';
import { CREATIVE_REFERENCES } from './data/portfolio.js';
import {
  isRecentSuccessfulSubmission,
  recordSuccessfulSubmission,
  saveUnsentInquiryDraft,
  clearUnsentInquiryDraft,
  submitInquiryToSupabase
} from './utils/inquirySubmit.js';

document.addEventListener('DOMContentLoaded', () => {

  const showToast = (message1, message2, isError = false) => {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '30px';
    toast.style.right = '30px';
    toast.style.background = isError ? 'rgba(239, 68, 68, 0.9)' : 'rgba(34, 197, 94, 0.9)';
    toast.style.backdropFilter = 'blur(10px)';
    toast.style.color = '#fff';
    toast.style.padding = '1rem 1.5rem';
    toast.style.borderRadius = '12px';
    toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
    toast.style.zIndex = '10000';
    toast.style.fontFamily = "'Inter', sans-serif";
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';

    toast.innerHTML = `<strong style="display:block;margin-bottom:0.25rem;">${message1}</strong><span style="font-size:0.9rem;opacity:0.9;">${message2}</span>`;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });

    setTimeout(() => {
      toast.style.transform = 'translateY(20px)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  };

  // 1. FLOATING LIQUID-GLASS NAVBAR EFFECT (rAF-throttled)
  const navbar = document.getElementById('main-navbar');
  const scrollThreshold = 40;
  let isScrolled = false;
  let scrollTicking = false;

  const updateNavbarScroll = () => {
    const shouldScroll = window.scrollY > scrollThreshold;
    if (shouldScroll !== isScrolled) {
      isScrolled = shouldScroll;
      navbar.classList.toggle('scrolled', shouldScroll);
    }
    scrollTicking = false;
  };

  const handleScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateNavbarScroll);
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  updateNavbarScroll(); // Initial check

  // Subtle top-navbar active section indicator
  const navSectionLinks = document.querySelectorAll('.nav-links .nav-link[href^="#"]');
  if (navSectionLinks.length > 0 && 'IntersectionObserver' in window) {
    const linkMap = new Map();
    navSectionLinks.forEach(link => {
      const id = link.getAttribute('href').slice(1);
      if (id) linkMap.set(id, link);
    });

    const navSpyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const activeLink = linkMap.get(entry.target.id);
          if (activeLink) {
            navSectionLinks.forEach(l => l.classList.remove('active'));
            activeLink.classList.add('active');
          }
        }
      });
    }, {
      rootMargin: '-30% 0px -55% 0px',
      threshold: 0.01
    });

    linkMap.forEach((_, id) => {
      const sec = document.getElementById(id);
      if (sec) navSpyObserver.observe(sec);
    });
  }


  // 2. MOBILE RESPONSIVE NAVIGATION
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  const toggleMobileMenu = () => {
    const isActive = mobileMenuToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    mobileMenuToggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    document.body.style.overflow = isActive ? 'hidden' : '';
  };

  const closeMobileMenu = () => {
    mobileMenuToggle.classList.remove('active');
    navMenu.classList.remove('active');
    mobileMenuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (mobileMenuToggle && navMenu) {
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);

    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close menu if clicked outside
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navMenu.classList.contains('active')) {
        closeMobileMenu();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        closeMobileMenu();
      }
    });
  }


  // 3. SUBTLE AMBIENT LIGHTS & TIMELINE PARALLAX INTERACTION
  const hero = document.querySelector('.hero-section');
  const spherePurple = document.getElementById('sphere-purple');
  const sphereCyan = document.getElementById('sphere-cyan');
  const timelineWrapper = document.querySelector('.hero-timeline-wrapper');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hero && (spherePurple || sphereCyan || timelineWrapper) && !prefersReducedMotion) {
    let ticking = false;

    hero.addEventListener('mousemove', (e) => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const { clientX, clientY } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const normX = (clientX - centerX) / centerX;
        const normY = (clientY - centerY) / centerY;

        // Silky, ultra-subtle ambient lights optical translation (damped for studio calm)
        if (spherePurple) {
          spherePurple.style.transform = `translate3d(${(normX * 4).toFixed(1)}px, ${(normY * 3).toFixed(1)}px, 0)`;
        }
        if (sphereCyan) {
          sphereCyan.style.transform = `translate3d(${(normX * -3.5).toFixed(1)}px, ${(normY * -2.5).toFixed(1)}px, 0)`;
        }

        // Extremely restrained micro-depth for timeline on desktop (damped to 2px)
        if (timelineWrapper && window.innerWidth > 768) {
          timelineWrapper.style.transform = `translate3d(${(normX * 2).toFixed(1)}px, ${(normY * 1.5).toFixed(1)}px, 0)`;
        }

        ticking = false;
      });
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      if (spherePurple) spherePurple.style.transform = 'translate3d(0, 0, 0)';
      if (sphereCyan) sphereCyan.style.transform = 'translate3d(0, 0, 0)';
      if (timelineWrapper) {
        timelineWrapper.style.transform = 'translate3d(0, 0, 0)';
      }
    });
  }


  // 4. KLUSTEERR PORTFOLIO SHOWCASE ENGINE (PHASE 1: CREATIVE REFERENCES)
  const referencesGrid = document.getElementById('creative-references-grid');
  const portfolioNavItems = document.querySelectorAll('.portfolio-nav-item');

  // Instagram Reel Preview Lightbox Modal
  const reelModal = document.getElementById('reel-modal');
  const reelModalClose = document.getElementById('reel-modal-close');
  const reelModalTitle = document.getElementById('reel-modal-title');
  const reelModalIframe = document.getElementById('reel-modal-iframe');
  const reelModalExternalLink = document.getElementById('reel-modal-external-link');

  const openReelModal = (reelId, title, externalUrl) => {
    if (!reelModal || !reelModalIframe) return;
    if (reelModalTitle) reelModalTitle.textContent = title || 'Creative Reference';
    reelModalIframe.src = `https://www.instagram.com/reel/${reelId}/embed/`;
    if (reelModalExternalLink) reelModalExternalLink.href = externalUrl || `https://www.instagram.com/reel/${reelId}/`;
    reelModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeReelModal = () => {
    if (!reelModal) return;
    reelModal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (reelModalIframe) reelModalIframe.src = '';
    }, 300);
  };

  if (reelModal && reelModalClose) {
    reelModalClose.addEventListener('click', closeReelModal);
    reelModal.addEventListener('click', (e) => {
      if (e.target === reelModal) {
        closeReelModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && reelModal.classList.contains('open')) {
        closeReelModal();
      }
    });
  }

  // High-Resolution Image Lightbox Modal Controller (for Thumbnail Designs)
  const lightbox = document.getElementById('image-lightbox');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxFullscreenBtn = document.getElementById('lightbox-fullscreen-btn');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxTag = document.getElementById('lightbox-tag');

  const openLightbox = (imageSrc, title, tag) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = imageSrc;
    lightboxImg.alt = title || 'Portfolio Showcase';
    if (lightboxTitle) lightboxTitle.textContent = title || '';
    if (lightboxTag) lightboxTag.textContent = tag || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    if (document.fullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (lightboxImg) lightboxImg.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    }, 350);
  };

  if (lightbox && lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }

  if (lightboxFullscreenBtn) {
    lightboxFullscreenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!document.fullscreenElement) {
        const wrapper = lightbox.querySelector('.lightbox-image-wrapper') || lightbox;
        if (wrapper.requestFullscreen) {
          wrapper.requestFullscreen().catch(() => {});
        } else if (wrapper.webkitRequestFullscreen) {
          wrapper.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
    });
  }

  // Render & Wire Phase 1: Café & Local Business Reels — Creative References
  const renderCreativeReferences = () => {
    if (!referencesGrid) return;

    // If grid not pre-rendered in HTML, render dynamically from CREATIVE_REFERENCES
    if (referencesGrid.children.length === 0) {
      referencesGrid.innerHTML = CREATIVE_REFERENCES.map(ref => {
        return `
          <article class="reference-card ${ref.accentClass}" style="--card-glow: ${ref.glowColor}">
            <div class="reference-card-header">
              <span class="ref-pill"><i class="fa-solid fa-compass-drafting"></i> ${ref.badgeText}</span>
              <i class="fa-brands fa-instagram ref-ig-badge"></i>
            </div>

            <div class="reference-preview-frame" data-reel-id="${ref.reelId}" data-reel-title="${ref.title}" data-reel-url="${ref.instagramUrl}" role="button" tabindex="0" aria-label="Preview ${ref.title}">
              <img 
                src="${ref.thumbnail}" 
                alt="${ref.title} Cover" 
                class="reference-thumbnail-img" 
                width="576"
                height="1024"
                loading="lazy" 
                decoding="async"
                onerror="if (this.src.indexOf('.webp') === -1) { this.src = '/assets/portfolio/reels/reel-${ref.number}.webp'; }">
              <div class="reference-thumbnail-overlay"></div>
              <span class="viewfinder-corner top-left"></span>
              <span class="viewfinder-corner top-right"></span>
              <span class="viewfinder-corner bottom-left"></span>
              <span class="viewfinder-corner bottom-right"></span>
              <div class="placeholder-top-bar">
                <span class="placeholder-badge"><i class="fa-brands fa-instagram"></i> 9:16 REEL</span>
                <span class="placeholder-status" style="color: #4ade80; background: rgba(34, 197, 94, 0.15); border-color: rgba(34, 197, 94, 0.35);"><i class="fa-solid fa-circle-check"></i> REFERENCE</span>
              </div>
              <div class="placeholder-center-visual">
                <div class="reel-play-circle" title="Click to preview embed">
                  <i class="fa-solid fa-play"></i>
                </div>
                <span class="placeholder-play-label">Quick Preview</span>
              </div>
              <div class="placeholder-bottom-bar">
                <span class="placeholder-ref-num">STYLE REF #${ref.number}</span>
                <span class="placeholder-note">Café &amp; Local Business</span>
              </div>
            </div>

            <div class="reference-card-body">
              <span class="ref-category-label">${ref.category}</span>
              <h3 class="ref-title">${ref.title}</h3>
              <p class="ref-focus-tag"><i class="fa-solid fa-wand-magic-sparkles"></i> ${ref.focusArea}</p>
              <p class="ref-disclaimer-note">*Curated external creator reference for visual direction, pacing &amp; promotional inspiration.</p>

              <div class="ref-actions">
                <a href="${ref.instagramUrl}" target="_blank" rel="noopener noreferrer" class="btn-watch-reel">
                  <i class="fa-brands fa-instagram"></i> Watch Original Reel <i class="fa-solid fa-arrow-up-right-from-square"></i>
                </a>
                <button class="btn-preview-reel" data-reel-id="${ref.reelId}" data-reel-title="${ref.title}" data-reel-url="${ref.instagramUrl}" title="Quick Preview Embed">
                  <i class="fa-solid fa-eye"></i>
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    // Attach click events for Quick Preview buttons
    const previewBtns = referencesGrid.querySelectorAll('.btn-preview-reel');
    previewBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const reelId = btn.getAttribute('data-reel-id');
        const reelTitle = btn.getAttribute('data-reel-title');
        const reelUrl = btn.getAttribute('data-reel-url');
        openReelModal(reelId, reelTitle, reelUrl);
      });
    });

    // Attach click & keyboard events for Preview Frames
    const previewFrames = referencesGrid.querySelectorAll('.reference-preview-frame');
    previewFrames.forEach(frame => {
      frame.addEventListener('click', () => {
        const reelId = frame.getAttribute('data-reel-id');
        const reelTitle = frame.getAttribute('data-reel-title');
        const reelUrl = frame.getAttribute('data-reel-url');
        openReelModal(reelId, reelTitle, reelUrl);
      });
      frame.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          frame.click();
        }
      });
    });
  };

  // VFX & Motion Graphics Video Player Controller (Generic for All Projects)
  const setupVfxPlayer = (suffix) => {
    const vfxPoster = document.getElementById(`vfx-poster-${suffix}`);
    const vfxVideo = document.getElementById(`vfx-video-${suffix}`);
    const btnPlayVfx = document.getElementById(`btn-play-vfx-${suffix}`);
    const btnFullscreenVfx = document.getElementById(`btn-fullscreen-vfx-${suffix}`);

    if (!vfxVideo) return;

    const startVfxPlayback = () => {
      if (vfxPoster) vfxPoster.style.display = 'none';
      vfxVideo.style.display = 'block';
      vfxVideo.play().catch(e => console.log('Autoplay prevented:', e));
      if (btnPlayVfx) {
        const text = btnPlayVfx.querySelector('.btn-play-text');
        if (text) text.textContent = 'Pause Video';
        const icon = btnPlayVfx.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-pause';
      }
    };

    const toggleVfxPlayback = () => {
      if (vfxVideo.style.display === 'none' || vfxVideo.paused) {
        startVfxPlayback();
      } else {
        vfxVideo.pause();
      }
    };

    if (vfxPoster) {
      vfxPoster.addEventListener('click', startVfxPlayback);
      vfxPoster.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startVfxPlayback();
        }
      });
    }

    if (btnPlayVfx) {
      btnPlayVfx.addEventListener('click', toggleVfxPlayback);
    }

    // Direct click on video to toggle play / pause
    vfxVideo.addEventListener('click', toggleVfxPlayback);

    if (btnFullscreenVfx) {
      btnFullscreenVfx.addEventListener('click', () => {
        startVfxPlayback();
        if (vfxVideo.requestFullscreen) {
          vfxVideo.requestFullscreen();
        } else if (vfxVideo.webkitRequestFullscreen) {
          vfxVideo.webkitRequestFullscreen();
        } else if (vfxVideo.webkitEnterFullscreen) {
          vfxVideo.webkitEnterFullscreen();
        }
      });
    }

    vfxVideo.addEventListener('play', () => {
      if (vfxPoster) vfxPoster.style.display = 'none';
      vfxVideo.style.display = 'block';
      if (btnPlayVfx) {
        const text = btnPlayVfx.querySelector('.btn-play-text');
        if (text) text.textContent = 'Pause Video';
        const icon = btnPlayVfx.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-pause';
      }
    });

    vfxVideo.addEventListener('pause', () => {
      if (btnPlayVfx) {
        const text = btnPlayVfx.querySelector('.btn-play-text');
        if (text) text.textContent = 'Play Video';
        const icon = btnPlayVfx.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-play';
      }
    });

    vfxVideo.addEventListener('ended', () => {
      if (btnPlayVfx) {
        const text = btnPlayVfx.querySelector('.btn-play-text');
        if (text) text.textContent = 'Replay Video';
        const icon = btnPlayVfx.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-rotate-right';
      }
    });
  };

  setupVfxPlayer('01');
  setupVfxPlayer('03');

  // Short Film Cinema Player Controller
  const shortFilmPoster = document.getElementById('short-film-poster-stage');
  const shortFilmPlayer = document.getElementById('short-film-player-wrapper');
  const shortFilmIframe = document.getElementById('short-film-iframe');
  const btnPlayFilm = document.getElementById('btn-play-short-film');
  const shortFilmFallback = document.getElementById('short-film-fallback');
  const btnReturnPoster = document.getElementById('btn-return-poster');

  const DRIVE_EMBED_URL = 'https://drive.google.com/file/d/1mOx35fzXwlKCDUNFUz5hct8LseKYgmel/preview';

  const activateShortFilmPlayer = () => {
    if (!shortFilmPoster || !shortFilmPlayer) return;

    // Reveal player wrapper and hide poster stage
    shortFilmPoster.style.display = 'none';
    shortFilmPlayer.style.display = 'block';

    if (shortFilmIframe) {
      // Ensure iframe src is loaded only on demand when user opens the player
      const targetSrc = shortFilmIframe.getAttribute('data-src') || DRIVE_EMBED_URL;
      if (!shortFilmIframe.src || shortFilmIframe.src === 'about:blank' || shortFilmIframe.src.indexOf('preview') === -1) {
        shortFilmIframe.src = targetSrc;
      }
    }
  };

  if (shortFilmPoster) {
    shortFilmPoster.addEventListener('click', activateShortFilmPlayer);
    shortFilmPoster.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateShortFilmPlayer();
      }
    });
  }

  if (btnPlayFilm) {
    btnPlayFilm.addEventListener('click', () => {
      activateShortFilmPlayer();
      const stage = document.getElementById('short-film');
      if (stage) {
        stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  if (btnReturnPoster) {
    btnReturnPoster.addEventListener('click', () => {
      if (shortFilmFallback) shortFilmFallback.style.display = 'none';
      if (shortFilmPoster) shortFilmPoster.style.display = 'block';
      if (shortFilmPlayer) shortFilmPlayer.style.display = 'none';
      if (shortFilmIframe) shortFilmIframe.src = 'about:blank';
    });
  }

  // Thumbnail Designs Lightbox Trigger
  const thumbnailCards = document.querySelectorAll('#thumbnails-gallery-grid .vfx-card, #thumbnails-gallery-grid .thumbnail-card');
  thumbnailCards.forEach(card => {
    const handleCardOpen = () => {
      const img = card.querySelector('img');
      const imgSrc = card.getAttribute('data-image-src') || (img ? img.src : null);
      const title = card.getAttribute('data-title') || card.querySelector('.ref-title')?.textContent || 'Thumbnail Concept';
      const tag = card.getAttribute('data-tag') || '16:9 Master Concept';
      if (imgSrc) {
        openLightbox(imgSrc, title, tag);
      }
    };
    card.addEventListener('click', handleCardOpen);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardOpen();
      }
    });
  });

  // Portfolio Jump Bar Navigation Highlight on Click & Dynamic Scroll Spy
  if (portfolioNavItems.length > 0) {
    portfolioNavItems.forEach(navItem => {
      navItem.addEventListener('click', () => {
        portfolioNavItems.forEach(item => item.classList.remove('active'));
        navItem.classList.add('active');
      });
    });

    const portfolioSections = [
      document.getElementById('creative-references'),
      document.getElementById('vfx-motion'),
      document.getElementById('thumbnails'),
      document.getElementById('short-film')
    ].filter(Boolean);

    if (portfolioSections.length > 0) {
      const portfolioNavObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const currentId = entry.target.getAttribute('id');
            portfolioNavItems.forEach(item => {
              const href = item.getAttribute('href');
              if (href === `#${currentId}`) {
                item.classList.add('active');
              } else {
                item.classList.remove('active');
              }
            });
          }
        });
      }, {
        threshold: 0.2,
        rootMargin: '-10% 0px -40% 0px'
      });

      portfolioSections.forEach(sec => portfolioNavObserver.observe(sec));
    }
  }

  // Initial render of Creative References
  renderCreativeReferences();


  // 5. DYNAMIC SCROLL ANIMATIONS (INTERSECTION OBSERVER)
  const fadeElements = document.querySelectorAll('.scroll-fade');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fadeElements.forEach(el => el.classList.add('active'));
  } else if ('IntersectionObserver' in window) {
    const scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          // Stop observing once animation triggered for premium flow
          scrollObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px'
    });

    fadeElements.forEach(el => scrollObserver.observe(el));
  } else {
    fadeElements.forEach(el => el.classList.add('active'));
  }


  // 6. RECRUITMENT MODAL ENGINE
  const applyBtn = document.getElementById('apply-btn');
  const modal = document.getElementById('application-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const recruitmentForm = document.getElementById('recruitment-form');
  const successMsg = document.getElementById('modal-success');
  let isSubmitting = false;

  const openModal = () => {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Stop page scroll
    const firstInput = document.getElementById('applicant-name');
    if (firstInput) firstInput.focus();
  };

  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = ''; // Resume scroll

    // Reset modal forms and clear any validation states after animation transition
    setTimeout(() => {
      recruitmentForm.style.display = 'block';
      successMsg.style.display = 'none';
      recruitmentForm.reset();
      recruitmentForm.querySelectorAll('.field-error').forEach(el => el.classList.remove('field-error'));
    }, 400);
  };

  if (applyBtn && modal && closeBtn) {
    applyBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });
  }

  // Clear field errors as user interacts
  if (recruitmentForm) {
    const formInputs = recruitmentForm.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
      input.addEventListener('input', () => input.classList.remove('field-error'));
      input.addEventListener('change', () => input.classList.remove('field-error'));
    });

    // Form submission handler
    recruitmentForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (isSubmitting) return;

      const submitBtn = recruitmentForm.querySelector('button[type="submit"]');
      const submitText = submitBtn.querySelector('.btn-conic-inner');
      const originalText = submitText.textContent;

      const nameInput = document.getElementById('applicant-name');
      const emailInput = document.getElementById('applicant-email');
      const roleInput = document.getElementById('applicant-role');
      const portfolioInput = document.getElementById('applicant-portfolio');
      const noteInput = document.getElementById('applicant-note');

      const fullName = nameInput.value.trim();
      const email = emailInput.value.trim();
      const skillset = roleInput.value.trim();
      const portfolio = portfolioInput.value.trim();
      const pitch = noteInput.value.trim();

      // Inline validation & friendly toast notifications
      if (!fullName) {
        nameInput.classList.add('field-error');
        nameInput.focus();
        showToast("Incomplete Form", "Please enter your full name.", true);
        return;
      }

      if (!email) {
        emailInput.classList.add('field-error');
        emailInput.focus();
        showToast("Incomplete Form", "Please enter your email address.", true);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        emailInput.classList.add('field-error');
        emailInput.focus();
        showToast("Invalid Email", "Please enter a valid email address.", true);
        return;
      }

      if (!skillset) {
        roleInput.classList.add('field-error');
        roleInput.focus();
        showToast("Incomplete Form", "Please select your primary skillset.", true);
        return;
      }

      if (!portfolio) {
        portfolioInput.classList.add('field-error');
        portfolioInput.focus();
        showToast("Incomplete Form", "Please enter your portfolio or showreel URL.", true);
        return;
      }

      try {
        const parsedUrl = new URL(portfolio);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch (_) {
        portfolioInput.classList.add('field-error');
        portfolioInput.focus();
        showToast("Invalid URL", "Please enter a valid URL (e.g. https://youtube.com/...).", true);
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';
      submitBtn.style.cursor = 'not-allowed';
      submitText.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="margin-right: 8px;"></i> Submitting...';

      try {
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
          throw new Error("Supabase client library unavailable. Please verify your network connection.");
        }

        const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
          throw new Error("Supabase configuration missing. VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be configured.");
        }

        const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

        const { error } = await supabaseClient
          .from('applications')
          .insert([
            {
              full_name: fullName,
              email: email,
              primary_skillset: skillset,
              portfolio_url: portfolio,
              brief_pitch: pitch
            }
          ]);

        if (error) {
          throw error;
        }

        // Show existing success state within modal
        recruitmentForm.style.display = 'none';
        successMsg.style.display = 'flex';
        showToast("Application Received!", "Thank you for applying to Klusteerr.", false);

        // Auto-close modal after user reads the confirmation
        setTimeout(() => {
          closeModal();
        }, 2800);
      } catch (error) {
        console.error("Error submitting recruitment form:", error);
        const isConfigError = error.message && error.message.includes("configuration missing");
        showToast(
          isConfigError ? "Configuration Error" : "Submission Failed",
          error.message || "Something went wrong. Please try again.",
          true
        );
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
        submitBtn.style.cursor = 'pointer';
        submitText.textContent = originalText;
      }
    });
  }

  // 6.5 CLIENT PROJECT INQUIRY ENGINE (DIRECT CLIENT LEADS)
  const inquiryForm = document.getElementById('client-inquiry-form');
  const inquirySuccess = document.getElementById('inquiry-success');
  const btnResetInquiry = document.getElementById('btn-reset-inquiry');
  const inquirySubmitBtn = document.getElementById('inquiry-submit-btn');
  const inquirySubmitIcon = document.getElementById('inquiry-submit-icon');
  const inquirySubmitText = document.getElementById('inquiry-submit-text');
  const inquiryErrorBanner = document.getElementById('inquiry-error-banner');
  const inquiryErrorMessage = document.getElementById('inquiry-error-message');
  const btnRetryInquiry = document.getElementById('btn-retry-inquiry');

  if (inquiryForm) {
    const nameInput = document.getElementById('inquiry-name');
    const emailInput = document.getElementById('inquiry-email');
    const brandInput = document.getElementById('inquiry-brand');
    const socialInput = document.getElementById('inquiry-social');
    const serviceSelect = document.getElementById('inquiry-service');
    const budgetSelect = document.getElementById('inquiry-budget');
    const deadlineInput = document.getElementById('inquiry-deadline');
    const descTextarea = document.getElementById('inquiry-desc');
    const honeypot = document.getElementById('inquiry-fax-field');

    // Field error elements
    const errName = document.getElementById('err-inquiry-name');
    const errEmail = document.getElementById('err-inquiry-email');
    const errSocial = document.getElementById('err-inquiry-social');
    const errService = document.getElementById('err-inquiry-service');
    const errDesc = document.getElementById('err-inquiry-desc');

    const hideErrorBanner = () => {
      if (inquiryErrorBanner) inquiryErrorBanner.style.display = 'none';
    };

    const showErrorBanner = (baseMsg, draftSaved) => {
      if (!inquiryErrorBanner || !inquiryErrorMessage) return;
      const draftNote = draftSaved
        ? ' A temporary unsent draft has been saved in your browser so your details are not lost, but your inquiry has NOT reached Klusteerr.'
        : ' Your entered form data has been preserved below, and your inquiry has NOT reached Klusteerr.';
      inquiryErrorMessage.textContent = `${baseMsg}${draftNote} Please click Retry Submission below or email klusteerr@gmail.com.`;
      inquiryErrorBanner.style.display = 'flex';
      inquiryErrorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // Real-time error clearance on interaction
    const inputsToWatch = [
      { el: nameInput, err: errName },
      { el: emailInput, err: errEmail },
      { el: socialInput, err: errSocial },
      { el: serviceSelect, err: errService },
      { el: descTextarea, err: errDesc }
    ];

    inputsToWatch.forEach(({ el, err }) => {
      if (el) {
        el.addEventListener('input', () => {
          el.classList.remove('field-error');
          if (err) err.classList.remove('visible');
          hideErrorBanner();
        });
        el.addEventListener('change', () => {
          el.classList.remove('field-error');
          if (err) err.classList.remove('visible');
          hideErrorBanner();
        });
      }
    });

    let isInquirySubmitting = false;

    const setSubmittingState = (submitting) => {
      isInquirySubmitting = submitting;
      if (inquirySubmitBtn) {
        inquirySubmitBtn.disabled = submitting;
        inquirySubmitBtn.setAttribute('aria-busy', submitting ? 'true' : 'false');
        inquirySubmitBtn.style.opacity = submitting ? '0.7' : '1';
        inquirySubmitBtn.style.cursor = submitting ? 'wait' : 'pointer';
      }
      if (btnRetryInquiry) {
        btnRetryInquiry.disabled = submitting;
      }
      if (inquirySubmitIcon) {
        inquirySubmitIcon.className = submitting
          ? 'fa-solid fa-spinner fa-spin'
          : 'fa-solid fa-paper-plane';
      }
      if (inquirySubmitText) {
        inquirySubmitText.textContent = submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry';
      }
    };

    const handleInquirySubmission = async () => {
      if (isInquirySubmitting) return;

      // 1. Anti-spam honeypot detection
      if (honeypot && honeypot.value.trim() !== '') {
        console.warn('Spam submission blocked by honeypot filter.');
        return;
      }

      // 2. Client-side field validation
      let hasError = false;
      let firstErrorEl = null;

      const fullName = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const brand = brandInput ? brandInput.value.trim() : '';
      const social = socialInput ? socialInput.value.trim() : '';
      const service = serviceSelect ? serviceSelect.value.trim() : '';
      const budget = budgetSelect ? budgetSelect.value.trim() : '';
      const deadline = deadlineInput ? deadlineInput.value.trim() : '';
      const desc = descTextarea ? descTextarea.value.trim() : '';

      // Validate Name (Required)
      if (!fullName) {
        hasError = true;
        nameInput.classList.add('field-error');
        if (errName) errName.classList.add('visible');
        if (!firstErrorEl) firstErrorEl = nameInput;
      }

      // Validate Email (Required)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        hasError = true;
        emailInput.classList.add('field-error');
        if (errEmail) errEmail.classList.add('visible');
        if (!firstErrorEl) firstErrorEl = emailInput;
      }

      // Validate Optional Social / Website URL if provided
      if (social && !/^https?:\/\//i.test(social)) {
        hasError = true;
        socialInput.classList.add('field-error');
        if (errSocial) errSocial.classList.add('visible');
        if (!firstErrorEl) firstErrorEl = socialInput;
      }

      // Validate Service Required (Required)
      if (!service) {
        hasError = true;
        serviceSelect.classList.add('field-error');
        if (errService) errService.classList.add('visible');
        if (!firstErrorEl) firstErrorEl = serviceSelect;
      }

      // Validate Project Description (Required, >= 10 chars)
      if (!desc || desc.length < 10) {
        hasError = true;
        descTextarea.classList.add('field-error');
        if (errDesc) errDesc.classList.add('visible');
        if (!firstErrorEl) firstErrorEl = descTextarea;
      }

      if (hasError) {
        if (firstErrorEl) {
          firstErrorEl.focus();
          firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // 3. Duplicate submission prevention (applies only after a confirmed successful submission)
      if (isRecentSuccessfulSubmission(email)) {
        showToast('Already Submitted', 'Your inquiry was already submitted moments ago.', true);
        return;
      }

      // 4. Begin Submission
      hideErrorBanner();
      setSubmittingState(true);

      const inquiryPayload = {
        full_name: fullName,
        email: email,
        brand_name: brand || null,
        website_or_social: social || null,
        service_required: service,
        project_description: desc,
        estimated_budget: budget || null,
        deadline: deadline || null,
        source: 'website_inquiry_form'
      };

      try {
        const result = await submitInquiryToSupabase(inquiryPayload, {
          supabaseLib: window.supabase,
          supabaseUrl: import.meta.env?.VITE_SUPABASE_URL,
          supabaseKey: import.meta.env?.VITE_SUPABASE_ANON_KEY
        });

        if (!result.ok) {
          // Save an unsent browser draft (never treated as a successful submission) and keep form values intact
          const draftSaved = saveUnsentInquiryDraft(inquiryPayload);
          showErrorBanner(result.userMessage, draftSaved);
          showToast(
            'Submission Failed',
            'Your inquiry could not be submitted to Klusteerr. Please retry or email klusteerr@gmail.com.',
            true
          );
          return;
        }

        // Confirmed Supabase insert: clear any previous unsent draft and record duplicate cooldown
        clearUnsentInquiryDraft(inquiryPayload);
        recordSuccessfulSubmission(email);

        // Populate summary elements in the success card
        const summaryName = document.getElementById('summary-name');
        const summaryEmail = document.getElementById('summary-email');
        const summaryService = document.getElementById('summary-service');
        if (summaryName) summaryName.textContent = fullName;
        if (summaryEmail) summaryEmail.textContent = email;
        if (summaryService) summaryService.textContent = service;

        // Transition from form to confirmed success state
        inquiryForm.style.display = 'none';
        if (inquirySuccess) {
          inquirySuccess.style.display = 'block';
          inquirySuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        showToast('Inquiry Submitted!', 'Your inquiry was sent to Klusteerr. Expect a reply within 24 hours.', false);
      } catch (fatalErr) {
        console.error('[Klusteerr Inquiry] Unexpected error processing submission:', fatalErr?.message || fatalErr);
        const draftSaved = saveUnsentInquiryDraft(inquiryPayload);
        showErrorBanner('An unexpected error prevented your inquiry from being submitted.', draftSaved);
        showToast('Submission Error', 'Your inquiry could not be submitted. Please retry or email klusteerr@gmail.com.', true);
      } finally {
        setSubmittingState(false);
      }
    };

    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleInquirySubmission();
    });

    if (btnRetryInquiry) {
      btnRetryInquiry.addEventListener('click', async () => {
        await handleInquirySubmission();
      });
    }

    // Reset Form Handler to submit another inquiry
    if (btnResetInquiry) {
      btnResetInquiry.addEventListener('click', () => {
        hideErrorBanner();
        if (inquirySuccess) inquirySuccess.style.display = 'none';
        inquiryForm.style.display = 'block';
        inquiryForm.reset();
        inquiryForm.querySelectorAll('.field-error').forEach(el => el.classList.remove('field-error'));
        inquiryForm.querySelectorAll('.field-error-msg').forEach(el => el.classList.remove('visible'));
        inquiryForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  // 7. KEYBOARD ACCESSIBILITY FOR CLICKABLE CONTACT CARDS (SPACE BAR ACTION)
  const contactCards = document.querySelectorAll('.contact-card');
  contactCards.forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault(); // Prevent page scrolling down
        card.click();
      }
    });
  });

  // 9. CONFIGURABLE CALENDLY BOOKING ENDPOINT
  const bookingButtons = document.querySelectorAll('.booking-btn, #discovery-call-card');
  const configuredCalendlyUrl = import.meta.env?.VITE_CALENDLY_URL || 'https://calendly.com/klusteerr/30min';
  bookingButtons.forEach(btn => {
    btn.href = configuredCalendlyUrl;
  });

  // 10. AGENCY SHOWREEL VIDEO PLAYER CONTROLLER
  const initShowreelPlayer = () => {
    const stage = document.getElementById('showreel-cinema-stage');
    const posterStage = document.getElementById('showreel-poster-stage');
    const video = document.getElementById('agency-showreel-video');
    const controlBar = document.getElementById('showreel-control-bar');
    const playToggleBtn = document.getElementById('showreel-play-toggle');
    const volumeToggleBtn = document.getElementById('showreel-volume-toggle');
    const fullscreenToggleBtn = document.getElementById('showreel-fullscreen-toggle');
    const progressBar = document.getElementById('showreel-progress-bar');
    const progressFill = document.getElementById('showreel-progress-fill');
    const timeDisplay = document.getElementById('showreel-time-display');
    const durationText = document.getElementById('showreel-duration-text');

    if (!video || !stage) return;

    const formatTime = (seconds) => {
      if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const updatePlayState = (isPlaying) => {
      if (playToggleBtn) {
        playToggleBtn.innerHTML = isPlaying 
          ? '<i class="fa-solid fa-pause"></i>' 
          : '<i class="fa-solid fa-play"></i>';
        playToggleBtn.setAttribute('aria-label', isPlaying ? 'Pause Video' : 'Play Video');
      }
      if (isPlaying) {
        stage.classList.add('playing');
        stage.classList.remove('paused');
      } else {
        stage.classList.remove('playing');
        stage.classList.add('paused');
      }
    };

    const startPlayback = () => {
      if (posterStage) posterStage.style.display = 'none';
      video.style.display = 'block';
      if (controlBar) controlBar.style.display = 'flex';
      video.play().then(() => {
        updatePlayState(true);
      }).catch(err => {
        console.warn('Playback initiation note:', err);
      });
    };

    const togglePlayback = () => {
      if (posterStage && posterStage.style.display !== 'none') {
        startPlayback();
      } else if (video.paused || video.ended) {
        video.play().then(() => updatePlayState(true)).catch(() => {});
      } else {
        video.pause();
        updatePlayState(false);
      }
    };

    // Poster click initiates playback
    if (posterStage) {
      posterStage.addEventListener('click', startPlayback);
      posterStage.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startPlayback();
        }
      });
    }

    // Toggle play/pause from control bar
    if (playToggleBtn) {
      playToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlayback();
      });
    }

    // Toggle play/pause by clicking video directly
    video.addEventListener('click', () => {
      togglePlayback();
    });

    // Volume / Mute Toggle
    if (volumeToggleBtn) {
      volumeToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        video.muted = !video.muted;
        volumeToggleBtn.innerHTML = video.muted
          ? '<i class="fa-solid fa-volume-xmark"></i>'
          : '<i class="fa-solid fa-volume-high"></i>';
        volumeToggleBtn.setAttribute('aria-label', video.muted ? 'Unmute Audio' : 'Mute Audio');
      });
    }

    // Time & Progress Updates
    video.addEventListener('timeupdate', () => {
      if (!isFinite(video.duration) || video.duration === 0) return;
      const progressPercent = (video.currentTime / video.duration) * 100;
      if (progressFill) progressFill.style.width = `${progressPercent.toFixed(2)}%`;
      if (timeDisplay) {
        timeDisplay.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
      }
    });

    // Metadata Loaded
    video.addEventListener('loadedmetadata', () => {
      if (timeDisplay) {
        timeDisplay.textContent = `0:00 / ${formatTime(video.duration)}`;
      }
      if (durationText) {
        durationText.textContent = formatTime(video.duration);
      }
    });

    // Seeking via Progress Bar
    if (progressBar) {
      progressBar.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = progressBar.getBoundingClientRect();
        const clickPos = (e.clientX - rect.left) / rect.width;
        if (isFinite(video.duration)) {
          video.currentTime = clickPos * video.duration;
        }
      });
    }

    // Fullscreen Toggle
    if (fullscreenToggleBtn) {
      fullscreenToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          if (stage.requestFullscreen) {
            stage.requestFullscreen();
          } else if (stage.webkitRequestFullscreen) {
            stage.webkitRequestFullscreen();
          } else if (video.webkitEnterFullscreen) {
            video.webkitEnterFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      });
    }

    document.addEventListener('fullscreenchange', () => {
      const isFullscreen = !!document.fullscreenElement;
      if (fullscreenToggleBtn) {
        fullscreenToggleBtn.innerHTML = isFullscreen
          ? '<i class="fa-solid fa-compress"></i>'
          : '<i class="fa-solid fa-expand"></i>';
      }
    });

    // State events
    video.addEventListener('play', () => updatePlayState(true));
    video.addEventListener('pause', () => updatePlayState(false));
    video.addEventListener('ended', () => {
      updatePlayState(false);
      if (playToggleBtn) {
        playToggleBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i>';
      }
    });

    // Fade control bar on mouse inactivity during playback
    let hideControlsTimeout;
    const showControls = () => {
      if (controlBar) controlBar.classList.add('visible');
      clearTimeout(hideControlsTimeout);
      if (!video.paused) {
        hideControlsTimeout = setTimeout(() => {
          if (controlBar) controlBar.classList.remove('visible');
        }, 3000);
      }
    };

    stage.addEventListener('mousemove', showControls);
    stage.addEventListener('touchstart', showControls, { passive: true });
    stage.addEventListener('mouseleave', () => {
      if (!video.paused && controlBar) {
        controlBar.classList.remove('visible');
      }
    });
  };

  // 12. FREQUENTLY ASKED QUESTIONS ACCORDION CONTROLLER
  const initFaqAccordion = () => {
    const faqAccordion = document.getElementById('faq-accordion');
    if (!faqAccordion) return;

    const faqItems = Array.from(faqAccordion.querySelectorAll('.faq-item'));
    const faqTriggers = faqItems.map(item => item.querySelector('.faq-trigger')).filter(Boolean);

    const closeItem = (item, trigger, content) => {
      item.classList.remove('active');
      trigger.setAttribute('aria-expanded', 'false');
      content.style.maxHeight = '0px';
      content.classList.remove('open');
      setTimeout(() => {
        if (!item.classList.contains('active')) {
          content.hidden = true;
        }
      }, 380);
    };

    const openItem = (item, trigger, content) => {
      content.hidden = false;
      // Allow browser to calculate scrollHeight
      requestAnimationFrame(() => {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        content.classList.add('open');
        content.style.maxHeight = content.scrollHeight + 'px';
      });
    };

    const toggleItem = (item) => {
      const trigger = item.querySelector('.faq-trigger');
      const content = item.querySelector('.faq-content');
      if (!trigger || !content) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Close all other items for a clean single-open accordion flow
      faqItems.forEach(otherItem => {
        if (otherItem !== item && otherItem.classList.contains('active')) {
          const otherTrigger = otherItem.querySelector('.faq-trigger');
          const otherContent = otherItem.querySelector('.faq-content');
          if (otherTrigger && otherContent) {
            closeItem(otherItem, otherTrigger, otherContent);
          }
        }
      });

      if (isExpanded) {
        closeItem(item, trigger, content);
      } else {
        openItem(item, trigger, content);
      }
    };

    // Attach click and keyboard events
    faqItems.forEach((item, index) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        toggleItem(item);
      });

      // WAI-ARIA Accordion Keyboard Navigation
      trigger.addEventListener('keydown', (e) => {
        let targetIndex = null;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          targetIndex = (index + 1) % faqTriggers.length;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          targetIndex = (index - 1 + faqTriggers.length) % faqTriggers.length;
        } else if (e.key === 'Home') {
          e.preventDefault();
          targetIndex = 0;
        } else if (e.key === 'End') {
          e.preventDefault();
          targetIndex = faqTriggers.length - 1;
        }

        if (targetIndex !== null && faqTriggers[targetIndex]) {
          faqTriggers[targetIndex].focus();
        }
      });
    });

    // Handle responsive window resizing to keep open content height accurate
    window.addEventListener('resize', () => {
      const activeItem = faqAccordion.querySelector('.faq-item.active');
      if (activeItem) {
        const activeContent = activeItem.querySelector('.faq-content');
        if (activeContent) {
          activeContent.style.maxHeight = activeContent.scrollHeight + 'px';
        }
      }
    }, { passive: true });
  };

  initFaqAccordion();
  initShowreelPlayer();
});
