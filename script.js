  // ── CURSOR ──────────────────────────────────────────────────
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursorRing');
  let cx = 0, cy = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
  });

  function animateRing() {
    rx += (cx - rx) * 0.12;
    ry += (cy - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll('a, button, .service-card, .slide, .review-card, .slider-thumb').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '18px'; cursor.style.height = '18px';
      ring.style.width = '52px'; ring.style.height = '52px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '10px'; cursor.style.height = '10px';
      ring.style.width = '36px'; ring.style.height = '36px';
    });
  });

  // ── NAV SCROLL ──────────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  const floatCta = document.getElementById('floatCta');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 60);
    floatCta.classList.toggle('visible', y > 400);
  });

  // ── MOBILE MENU ─────────────────────────────────────────────
  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('mobileMenu').classList.add('open');
  });
  document.getElementById('mobileClose').addEventListener('click', () => {
    document.getElementById('mobileMenu').classList.remove('open');
  });
  function closeMobile() {
    document.getElementById('mobileMenu').classList.remove('open');
  }

  // ── SCROLL REVEAL ───────────────────────────────────────────
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // ── COUNTER ANIMATION ───────────────────────────────────────
  const counters = document.querySelectorAll('[data-count]');
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) { el.textContent = target + (target >= 100 ? '%' : '+'); clearInterval(timer); return; }
        el.textContent = Math.floor(current) + (target >= 100 ? '%' : '+');
      }, 20);
      countObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => countObs.observe(c));

  // ── GALLERY SLIDER ──────────────────────────────────────────
  (function() {
    const track       = document.getElementById('sliderTrack');
    const slides      = document.querySelectorAll('.slide');
    const dots        = document.querySelectorAll('.slider-dot');
    const thumbs      = document.querySelectorAll('.slider-thumb');
    const progress    = document.getElementById('sliderProgress');
    const currentNum  = document.getElementById('slideCurrentNum');
    const totalNum    = document.getElementById('slideTotalNum');
    const TOTAL       = slides.length;
    const AUTO_DELAY  = 5000; // ms between auto-advances

    const outer    = document.querySelector('.slider-outer');

    if (!track || !TOTAL) return;

    let current   = 0;
    let autoTimer = null;
    let progTimer = null;
    let isPaused  = false;

    if (totalNum) totalNum.textContent = TOTAL;

    function goTo(index) {
      // Wrap around
      index = (index + TOTAL) % TOTAL;

      // Deactivate old slide
      slides[current].classList.remove('active');
      dots[current] && dots[current].classList.remove('active');
      thumbs[current] && thumbs[current].classList.remove('active');

      // Pause any playing video on old slide
      const oldVideo = slides[current].querySelector('video');
      if (oldVideo) { oldVideo.pause(); oldVideo.currentTime = 0; }

      current = index;

      // Activate new slide
      slides[current].classList.add('active');
      dots[current] && dots[current].classList.add('active');
      thumbs[current] && thumbs[current].classList.add('active');

      // Scroll thumb into view
      thumbs[current] && thumbs[current].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

      // Move track using px (not %) — prevents mobile overflow shift
      // slideWidth = the outer container's actual rendered width on screen
      const slideWidth = outer.getBoundingClientRect().width;
      track.style.transform = 'translateX(-' + (current * slideWidth) + 'px)';

      // Update counter
      if (currentNum) currentNum.textContent = current + 1;

      // Play video if this slide is a video slide
      const newVideo = slides[current].querySelector('video');
      if (newVideo) { newVideo.play().catch(() => {}); }

      // Reset progress bar
      resetProgress();
    }

    // Recalculate position on window resize so slides stay in sync
    window.addEventListener('resize', () => {
      const slideWidth = outer.getBoundingClientRect().width;
      track.style.transition = 'none';
      track.style.transform = 'translateX(-' + (current * slideWidth) + 'px)';
      // Re-enable transition after reflow
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          track.style.transition = 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)';
        });
      });
    });

    function resetProgress() {
      // Progress bar hidden since autoplay is off
      if (progress) { progress.style.display = 'none'; }
    }

    function startAuto() {
      // Auto-play disabled — manual navigation only
      clearInterval(autoTimer);
    }

    function stopAuto() {
      clearInterval(autoTimer);
      clearTimeout(progTimer);
      if (progress) { progress.style.transition = 'none'; progress.style.width = '0%'; }
    }

    // Arrow buttons
    document.getElementById('sliderPrev') && document.getElementById('sliderPrev').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      goTo(current - 1); stopAuto(); startAuto();
    });
    document.getElementById('sliderNext') && document.getElementById('sliderNext').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      goTo(current + 1); stopAuto(); startAuto();
    });

    // Dot clicks
    dots.forEach(dot => dot.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      goTo(+dot.dataset.index); stopAuto(); startAuto();
    }));

    // Thumbnail clicks
    thumbs.forEach(thumb => thumb.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      goTo(+thumb.dataset.index); stopAuto(); startAuto();
    }));

    // Hover pause removed — autoplay is off

    // Touch / swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); stopAuto(); startAuto(); }
    });

    // Keyboard support
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { goTo(current - 1); stopAuto(); startAuto(); }
      if (e.key === 'ArrowRight') { goTo(current + 1); stopAuto(); startAuto(); }
    });

    // Kick off
    goTo(0);
    startAuto();
  })();

  // ── SERVICE PICKER ──────────────────────────────────────────
  const servicePrices = {
    'Classic Lash Extensions': 8000,
    'Volume Lash Extensions': 14000,
    'Hybrid Lash Set': 11000,
    'Lash Lift & Tint': 7500,
    'Brow Lamination': 6500,
    'Brow Shaping & Tinting': 4000,
    'Lash Infill / Refill': 5000,
    'Lash & Brow Combo': 16000
  };

  function toggleService(label) {
    const cb = label.querySelector('input[type="checkbox"]');
    // Let the browser handle the check toggle naturally,
    // then update visual state after a microtask
    setTimeout(() => {
      label.classList.toggle('checked', cb.checked);
      updateTotal();
    }, 0);
  }

  function updateTotal() {
    const checked = document.querySelectorAll('#servicePicker input[type="checkbox"]:checked');
    let total = 0;
    checked.forEach(cb => { total += servicePrices[cb.value] || 0; });
    const el = document.getElementById('spTotal');
    if (el) {
      el.textContent = total > 0 ? '₦' + total.toLocaleString() : '₦0';
      el.classList.toggle('has-selection', total > 0);
    }
  }

  // ── BOOKING FORM ────────────────────────────────────────────
  function submitBooking(e) {
    e.preventDefault();

    // Collect all field values
    const firstName = document.getElementById('fieldFirstName').value.trim();
    const lastName  = document.getElementById('fieldLastName').value.trim();
    const phone     = document.getElementById('fieldPhone').value.trim();
    const email     = document.getElementById('fieldEmail').value.trim();
    // Collect all checked services
    const checkedBoxes = document.querySelectorAll('#servicePicker input[type="checkbox"]:checked');
    if (checkedBoxes.length === 0) {
      alert('Please select at least one service.');
      const btn2 = document.getElementById('submitBtn');
      btn2.textContent = 'Request Appointment →';
      btn2.disabled = false;
      return;
    }
    const service = Array.from(checkedBoxes).map(cb => cb.value).join(', ');
    const date      = document.getElementById('fieldDate').value;
    const time      = document.getElementById('fieldTime').value;
    const notes     = document.getElementById('fieldNotes').value.trim();

    // Mirror client email into Formspree _replyto so owner can reply directly
    if (email) document.getElementById('hiddenReply').value = email;

    // ── STEP 1: Submit to Formspree (sends email to owner) ────
    // The form has action="https://formspree.io/f/xjgznjke"
    // Formspree handles the POST — we intercept only to also open WhatsApp
    const formEl = document.getElementById('bookingForm');
    const formData = new FormData(formEl);

    // Show loading state on button
    const btn = document.getElementById('submitBtn');
    btn.textContent = 'Sending...';
    btn.disabled = true;

    fetch(formEl.action, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
    .then(res => {
      // Whether Formspree succeeds or not (e.g. ID not yet set up),
      // we always proceed to show success + open WhatsApp
      showSuccessAndWhatsApp(firstName, lastName, phone, email, service, date, time, notes);
    })
    .catch(() => {
      // Even on network error, open WhatsApp so booking is never lost
      showSuccessAndWhatsApp(firstName, lastName, phone, email, service, date, time, notes);
    });
  }

  function showSuccessAndWhatsApp(firstName, lastName, phone, email, service, date, time, notes) {
    // ── STEP 2: Show success screen ───────────────────────────
    const form    = document.getElementById('bookingForm');
    const success = document.getElementById('bookingSuccess');
    form.style.display    = 'none';
    success.style.display = 'flex';
    showToast();

    // ── STEP 3: Open WhatsApp with pre-filled booking message ─
    const waNumber = '2348141800635';
    const msg = [
      '🌸 *NEW LASHLUX BOOKING REQUEST*',
      '',
      '👤 *Client Details*',
      `Name: ${firstName} ${lastName}`,
      `Phone: ${phone}`,
      email ? `Email: ${email}` : '',
      '',
      '💅 *Booking Details*',
      `Service: ${service}`,
      `Date: ${date}`,
      `Time: ${time}`,
      notes ? `Notes: ${notes}` : '',
      '',
      '— Sent via LashLux website booking form'
    ].filter(line => line !== null).join('\n');

    const waURL = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(msg);

    // Small delay so the success screen shows first, then WhatsApp opens
    setTimeout(() => { window.open(waURL, '_blank'); }, 800);
  }

  // ── TOAST ───────────────────────────────────────────────────
  function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
  }

  // ── SET MIN DATE ─────────────────────────────────────────────
  const dateInput = document.querySelector('input[type="date"]');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }