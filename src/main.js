/* ==========================================================================
   KLUSTEERR WEBSITE INTERACTION ENGINE
   ========================================================================== */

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

  // 1. FLOATING LIQUID-GLASS NAVBAR EFFECT
  const navbar = document.getElementById('main-navbar');
  const scrollThreshold = 40;

  const handleScroll = () => {
    if (window.scrollY > scrollThreshold) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial check


  // 2. MOBILE RESPONSIVE NAVIGATION
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMobileMenu = () => {
    mobileMenuToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  };

  const closeMobileMenu = () => {
    mobileMenuToggle.classList.remove('active');
    navMenu.classList.remove('active');
  };

  mobileMenuToggle.addEventListener('click', toggleMobileMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Close menu if clicked outside
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && navMenu.classList.contains('active')) {
      closeMobileMenu();
    }
  });


  // 3. AMBIENT GLASS SPHERES PARALLAX MOUSE EFFECT
  const hero = document.querySelector('.hero-section');
  const spherePurple = document.getElementById('sphere-purple');
  const sphereCyan = document.getElementById('sphere-cyan');

  if (hero && spherePurple && sphereCyan) {
    hero.addEventListener('mousemove', (e) => {
      const { clientX, clientY } = e;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      // Calculate translation offsets
      const offsetXPurpleX = (clientX - centerX) * 0.025;
      const offsetXPurpleY = (clientY - centerY) * 0.025;

      const offsetXCyanX = (clientX - centerX) * -0.015;
      const offsetXCyanY = (clientY - centerY) * -0.015;

      // Apply transforms smoothly
      spherePurple.style.transform = `translate3d(${offsetXPurpleX}px, ${offsetXPurpleY}px, 0)`;
      sphereCyan.style.transform = `translate3d(${offsetXCyanX}px, ${offsetXCyanY}px, 0)`;
    });
  }


  // 4. CINEMATIC 3D PORTFOLIO CAROUSEL LOGIC
  const carousel = document.getElementById('3d-carousel');
  const cards = Array.from(document.querySelectorAll('.carousel-card'));
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const indicatorsContainer = document.getElementById('carousel-indicators');
  const filterBtns = document.querySelectorAll('.portfolio-filters .filter-btn');
  const purpleGlow = document.getElementById('carousel-glow-purple');
  const cyanGlow = document.getElementById('carousel-glow-cyan');

  let currentFilter = 'all';
  let activeCards = [...cards];
  let currentIndex = 0;
  let autoplayTimer = null;
  let inactivityTimer = null;
  const autoplayDelay = 4000;
  const resumeDelay = 5000;

  // Helper function to calculate circular index distance mapping in 3D
  const getDiff = (index, current, total) => {
    let diff = index - current;
    while (diff < -total / 2) diff += total;
    while (diff > total / 2) diff -= total;
    return diff;
  };

  // Re-build indicator dots
  const updateIndicators = () => {
    indicatorsContainer.innerHTML = '';
    activeCards.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.classList.add('carousel-dot');
      if (index === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => {
        goToSlide(index);
        startAutoplayWithDelay();
      });
      indicatorsContainer.appendChild(dot);
    });
  };

  // Main 3D Layout update engine
  const updateCarousel = () => {
    if (activeCards.length === 0) return;

    // Boundary wrap-around check
    if (currentIndex < 0) currentIndex = activeCards.length - 1;
    if (currentIndex >= activeCards.length) currentIndex = 0;

    activeCards.forEach((card, index) => {
      card.style.display = 'flex';
      card.classList.remove('active', 'prev', 'next', 'hidden-left', 'hidden-right');

      const diff = getDiff(index, currentIndex, activeCards.length);
      const video = card.querySelector('.card-video');

      if (diff === 0) {
        card.classList.add('active');
        card.style.zIndex = 10;
        card.style.setProperty('--card-glow', card.getAttribute('data-glow'));
        if (video) {
          video.play().catch(() => { });
        }
      } else if (diff === -1) {
        card.classList.add('prev');
        card.style.zIndex = 5;
        if (video) video.pause();
      } else if (diff === 1) {
        card.classList.add('next');
        card.style.zIndex = 5;
        if (video) video.pause();
      } else if (diff < 0) {
        card.classList.add('hidden-left');
        card.style.zIndex = 1;
        if (video) video.pause();
      } else {
        card.classList.add('hidden-right');
        card.style.zIndex = 1;
        if (video) video.pause();
      }
    });

    // Update active dot
    const dots = Array.from(indicatorsContainer.querySelectorAll('.carousel-dot'));
    dots.forEach((dot, index) => {
      if (index === currentIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Ambient background glow color reaction based on dominant active color
    if (activeCards[currentIndex] && purpleGlow && cyanGlow) {
      const glowColor = activeCards[currentIndex].getAttribute('data-glow');
      purpleGlow.style.background = `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`;
      if (glowColor.includes('0, 217, 255')) { // cyan active
        cyanGlow.style.opacity = '0.25';
        purpleGlow.style.opacity = '0.08';
      } else if (glowColor.includes('233, 75, 143')) { // pink/magenta active
        purpleGlow.style.opacity = '0.25';
        cyanGlow.style.opacity = '0.08';
      } else { // purple active
        purpleGlow.style.opacity = '0.2';
        cyanGlow.style.opacity = '0.12';
      }
    }
  };

  const nextSlide = () => {
    currentIndex = (currentIndex + 1) % activeCards.length;
    updateCarousel();
  };

  const prevSlide = () => {
    currentIndex = (currentIndex - 1 + activeCards.length) % activeCards.length;
    updateCarousel();
  };

  const goToSlide = (index) => {
    currentIndex = index;
    updateCarousel();
  };

  // Video hover behavior: restart active video from beginning
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      if (card.classList.contains('active')) {
        const video = card.querySelector('.card-video');
        if (video) {
          video.currentTime = 0;
          video.play().catch(() => { });
        }
      }
    });
  });

  // Autoplay Timer Logic
  const startAutoplay = () => {
    stopAutoplay();
    autoplayTimer = setInterval(nextSlide, autoplayDelay);
  };

  const stopAutoplay = () => {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  };

  const startAutoplayWithDelay = () => {
    stopAutoplay();
    if (inactivityTimer) clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
      startAutoplay();
    }, resumeDelay);
  };

  // Category Filter Pills logic
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentFilter = btn.getAttribute('data-filter');

      // Hide all cards not in filter
      cards.forEach(card => {
        card.style.display = 'none';
        card.classList.remove('active', 'prev', 'next', 'hidden-left', 'hidden-right');
        const v = card.querySelector('.card-video');
        if (v) v.pause();
      });

      if (currentFilter === 'all') {
        activeCards = [...cards];
      } else {
        activeCards = cards.filter(card => card.getAttribute('data-category') === currentFilter);
      }

      currentIndex = 0;
      updateIndicators();
      updateCarousel();
      startAutoplayWithDelay();
    });
  });

  // Controls bindings
  if (nextBtn && prevBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      startAutoplayWithDelay();
    });
    prevBtn.addEventListener('click', () => {
      prevSlide();
      startAutoplayWithDelay();
    });
  }

  // Viewport Hover Pause
  const viewport = document.querySelector('.carousel-viewport');
  if (viewport) {
    viewport.addEventListener('mouseenter', () => {
      stopAutoplay();
      if (inactivityTimer) clearTimeout(inactivityTimer);
    });
    viewport.addEventListener('mouseleave', () => {
      startAutoplay();
    });
  }

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    // Avoid triggering keys while typing in modal text inputs
    if (document.activeElement.tagName === 'INPUT' ||
      document.activeElement.tagName === 'TEXTAREA' ||
      document.activeElement.tagName === 'SELECT') {
      return;
    }
    if (e.key === 'ArrowLeft') {
      prevSlide();
      startAutoplayWithDelay();
    } else if (e.key === 'ArrowRight') {
      nextSlide();
      startAutoplayWithDelay();
    }
  });

  // Touch & Mouse Drag gesture sliding
  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  let wasDragged = false;
  const dragThreshold = 60; // drag delta threshold in px

  const dragStart = (clientX) => {
    isDragging = true;
    wasDragged = false;
    startX = clientX;
    currentX = clientX;
    stopAutoplay();
  };

  const dragMove = (clientX) => {
    if (!isDragging) return;
    currentX = clientX;
    if (Math.abs(currentX - startX) > 10) {
      wasDragged = true;
    }
  };

  const dragEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    const deltaX = currentX - startX;
    if (Math.abs(deltaX) > dragThreshold) {
      if (deltaX > 0) {
        prevSlide();
      } else {
        nextSlide();
      }
    }
    startAutoplayWithDelay();
  };

  // Mouse Drag listeners
  carousel.addEventListener('mousedown', (e) => {
    if (e.button === 0 && !e.target.closest('a')) {
      dragStart(e.clientX);
    }
  });

  window.addEventListener('mousemove', (e) => {
    dragMove(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    dragEnd();
  });

  // Touch Swipe listeners
  carousel.addEventListener('touchstart', (e) => {
    dragStart(e.touches[0].clientX);
  }, { passive: true });

  carousel.addEventListener('touchmove', (e) => {
    dragMove(e.touches[0].clientX);
  }, { passive: true });

  carousel.addEventListener('touchend', () => {
    dragEnd();
  }, { passive: true });

  // Mobile accordion interaction
  const cardInfos = document.querySelectorAll('.card-info');
  cardInfos.forEach(info => {
    info.addEventListener('click', (e) => {
      // Only trigger if we aren't dragging the carousel
      if (wasDragged) {
        e.preventDefault();
        return;
      }

      // Toggle accordion on mobile/tablet widths
      if (window.innerWidth <= 1024) {
        info.closest('.carousel-card').classList.toggle('expanded');
      }
    });
  });

  // Initialize Portfolio Carousel elements
  updateIndicators();
  updateCarousel();
  startAutoplay();


  // 5. DYNAMIC SCROLL ANIMATIONS (INTERSECTION OBSERVER)
  const fadeElements = document.querySelectorAll('.scroll-fade');

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Stop observing once animation triggered for premium flow
        scrollObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  fadeElements.forEach(el => scrollObserver.observe(el));


  // 6. RECRUITMENT MODAL ENGINE
  const applyBtn = document.getElementById('apply-btn');
  const modal = document.getElementById('application-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const recruitmentForm = document.getElementById('recruitment-form');
  const successMsg = document.getElementById('modal-success');

  const openModal = () => {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Stop page scroll
  };

  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = ''; // Resume scroll

    // Reset modal forms after animation transition
    setTimeout(() => {
      recruitmentForm.style.display = 'block';
      successMsg.style.display = 'none';
      recruitmentForm.reset();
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
  }

  // Form submission handler
  if (recruitmentForm) {
    recruitmentForm.addEventListener('submit', async (e) => {
      e.preventDefault();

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

      if (!fullName || !email || !skillset || !portfolio) {
        alert("Please fill in all required fields.");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert("Please enter a valid email address.");
        return;
      }

      try {
        new URL(portfolio);
      } catch (_) {
        alert("Please enter a valid URL for your portfolio.");
        return;
      }

      const payload = {
        fullName,
        email,
        skillset,
        portfolio,
        pitch
      };

      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';
      submitBtn.style.cursor = 'not-allowed';
      submitText.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="margin-right: 8px;"></i> Submitting...';

      try {
        const supabaseUrl = 'https://usbzzrjgknwmycrjwzrd.supabase.co';
        const supabaseKey = 'sb_publishable_ijRxR7isK7E-L7nAN0N34g_RZPwU2AU';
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

        // Success
        recruitmentForm.reset();
        closeModal();
        showToast("Application submitted successfully.", "Thank you for applying to Klusteerr.");
      } catch (error) {
        console.error("Error submitting form:", error);
        showToast("Something went wrong.", "Please try again.", true);
      } finally {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
        submitBtn.style.cursor = 'pointer';
        submitText.textContent = originalText;
      }
    });
  }

  // 7. HERO TEXT ROTATION ANIMATION (SLIDE & FADE)
  const dynamicWords = document.querySelectorAll('.hero-section .dynamic-word');
  if (dynamicWords.length > 0) {
    let wordIndex = 0;

    const rotateWords = () => {
      const currentWord = dynamicWords[wordIndex];
      // Mark current word as exiting
      currentWord.classList.remove('active');
      currentWord.classList.add('exit');

      // Calculate next word index
      wordIndex = (wordIndex + 1) % dynamicWords.length;
      const nextWord = dynamicWords[wordIndex];

      // Prepare and activate next word
      nextWord.classList.remove('exit');
      nextWord.classList.add('active');

      // Clean up exit class after slide transition completes (matches CSS 0.75s transition)
      setTimeout(() => {
        currentWord.classList.remove('exit');
      }, 750);
    };

    // Rotate every 3.5 seconds
    setInterval(rotateWords, 3500);
  }

  // 8. KEYBOARD ACCESSIBILITY FOR CLICKABLE CONTACT CARDS (SPACE BAR ACTION)
  const contactCards = document.querySelectorAll('.contact-card');
  contactCards.forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault(); // Prevent page scrolling down
        card.click();
      }
    });
  });
});
