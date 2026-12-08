document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const progress = document.querySelector('#scrollProgress span');
  const heroVisual = document.querySelector('.hero-visual');
  const heroOrbs = document.querySelectorAll('.hero-orb');
  const parallaxQuery = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );

  // Confirm local image paths and reveal a helpful fallback if an asset is missing.
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.classList.add('image-missing');
      img.setAttribute('alt', img.getAttribute('alt') + ' (image file not found)');
      console.warn('Image could not be loaded:', img.currentSrc || img.src);
    });
  });

  // Batch scroll-linked styles into one update per animation frame.
  let scrollFrame = null;
  let previousParallax = 0;
  const updateScrollUI = () => {
    scrollFrame = null;
    const y = Math.max(0, window.scrollY);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(1, y / max) : 0;
    progress.style.transform = `scaleX(${value})`;
    header.classList.toggle('scrolled', y > 24);

    const parallax = parallaxQuery.matches ? Math.min(y, 500) : 0;
    if (parallax !== previousParallax) {
      heroVisual.style.transform = parallax ? `translateY(${parallax * 0.035}px)` : '';
      heroOrbs.forEach((orb, index) => {
        const offset = parallax * (index === 0 ? 0.018 : -0.024);
        orb.style.transform = parallax ? `translateY(${offset}px)` : '';
      });
      previousParallax = parallax;
    }
  };
  const scheduleScrollUI = () => {
    if (scrollFrame === null) scrollFrame = requestAnimationFrame(updateScrollUI);
  };
  window.addEventListener('scroll', scheduleScrollUI, { passive: true });
  window.addEventListener('resize', scheduleScrollUI);
  parallaxQuery.addEventListener('change', scheduleScrollUI);
  updateScrollUI();

  // Accessible mobile navigation.
  const closeMenu = () => {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('inert', '');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  };
  menuToggle.addEventListener('click', () => {
    const open = !mobileMenu.classList.contains('open');
    mobileMenu.classList.toggle('open', open);
    menuToggle.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (open) mobileMenu.removeAttribute('inert');
    else mobileMenu.setAttribute('inert', '');
  });
  mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (mobileMenu.classList.contains('open') && !mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 850) closeMenu();
  });

  // Let CSS set the scroll offset, easing behavior and reduced-motion preference.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.hash;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ block: 'start' });
      history.replaceState(null, '', hash);
    });
  });

  // Use a wider exit margin so the reveal translation cannot retrigger entry.
  if ('IntersectionObserver' in window) {
    const enterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    }, { rootMargin: '20px 0px' });
    const exitObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) entry.target.classList.remove('is-visible');
      });
    }, { rootMargin: '60px 0px' });
    document.documentElement.classList.add('motion-ready');
    document.querySelectorAll('.reveal').forEach((item) => {
      enterObserver.observe(item);
      exitObserver.observe(item);
    });
  }

  // Highlight the navigation item for the section currently in view.
  const navLinks = [...document.querySelectorAll('.desktop-nav .nav-link')];
  const sections = [...document.querySelectorAll('main section[id]')];
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', active);
        });
      });
    }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  const consultationForm = document.getElementById('consultationForm');
  consultationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(consultationForm);
    const labels = [
      ['name', 'Name'],
      ['email', 'Email'],
      ['website', 'Website'],
      ['service', 'Service'],
      ['goal', 'Business goal'],
    ];
    const details = labels
      .map(([name, label]) => [label, fields.get(name).trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);
    const body = ['Hi Raisul,', '', 'I’d like to discuss a free consultation.', '', ...details]
      .join('\r\n');
    const subject = encodeURIComponent('Business Growth Consultation');
    window.location.href = `${consultationForm.action}?subject=${subject}&body=${encodeURIComponent(body)}`;
  });

  document.getElementById('year').textContent = new Date().getFullYear();
});
