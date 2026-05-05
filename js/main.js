/* =============================================
   SPINEX Conseil & Gestion — Scripts v2.0
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Barre de progression au scroll ── */
  const progressBar = document.createElement('div');
  progressBar.id = 'progressBar';
  progressBar.className = 'progress-bar';
  document.body.insertBefore(progressBar, document.body.firstChild);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.width = (scrolled * 100) + '%';
  }, { passive: true });


  /* ── 2. Navigation — scroll state + active link ── */
  const nav = document.getElementById('nav');

  const onNavScroll = () => {
    if (!nav) return;
    const scrolled = window.scrollY > 40;
    nav.classList.toggle('nav--scrolled', scrolled);
    nav.classList.toggle('nav--top', !scrolled);
  };
  window.addEventListener('scroll', onNavScroll, { passive: true });
  onNavScroll(); // état initial

  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a, .nav__mobile a').forEach(a => {
    const href = a.getAttribute('href')?.split('/').pop();
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });


  /* ── 3. Burger menu ── */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');

  burger?.addEventListener('click', () => {
    const isOpen = mobileMenu?.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  });

  // Fermeture au clic sur un lien du menu mobile
  mobileMenu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger?.classList.remove('open');
      burger?.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    });
  });


  /* ── 4. Reveal animations avec stagger ── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Stagger sur les siblings reveal du même parent
        const siblings = entry.target.parentElement.querySelectorAll('.reveal:not(.visible)');
        siblings.forEach((el, i) => {
          setTimeout(() => el.classList.add('visible'), i * 90);
          revealObserver.unobserve(el);
        });
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


  /* ── 5. Compteurs KPI animés (rAF + easing) ── */
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  const kpiObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const target = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const duration = 1800;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutCubic(progress);
        const current = Math.round(eased * target);
        el.textContent = prefix + current.toLocaleString('fr-FR') + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = prefix + target.toLocaleString('fr-FR') + suffix;
        }
      };

      requestAnimationFrame(tick);
      kpiObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => kpiObserver.observe(el));


  /* ── 6. Simulateur coût d'embauche ── */
  const simSalaire = document.getElementById('simSalaire');

  if (simSalaire) {
    const fmt = n => n.toLocaleString('fr-FR') + ' €';

    const updateSim = () => {
      const brut  = parseFloat(simSalaire.value) || 0;
      const net   = Math.round(brut * 0.775);
      const pat   = Math.round(brut * 0.42);
      const total = brut + pat;

      const simBrut  = document.getElementById('simBrut');
      const simNet   = document.getElementById('simNet');
      const simPat   = document.getElementById('simPat');
      const simTotal = document.getElementById('simTotal');

      if (simBrut)  simBrut.textContent  = fmt(brut);
      if (simNet)   simNet.textContent   = fmt(net);
      if (simPat)   simPat.textContent   = fmt(pat);
      if (simTotal) simTotal.textContent = fmt(total);
    };

    simSalaire.addEventListener('input', updateSim);
    updateSim(); // init au chargement
  }


  /* ── 7. Formulaire de contact ── */
  const contactForm = document.getElementById('contactForm');

  contactForm?.addEventListener('submit', e => {
    e.preventDefault();

    const btn     = contactForm.querySelector('button[type="submit"]');
    const success = document.getElementById('formSuccess');

    // Champs requis
    const fields = {
      nom:     contactForm.querySelector('[name="nom"]'),
      email:   contactForm.querySelector('[name="email"]'),
      objet:   contactForm.querySelector('[name="objet"]'),
      message: contactForm.querySelector('[name="message"]'),
      rgpd:    contactForm.querySelector('[name="rgpd"]'),
    };

    // Nettoyage des erreurs précédentes
    Object.values(fields).forEach(f => f?.classList.remove('input-error'));

    // Validation
    let valid = true;
    Object.entries(fields).forEach(([key, field]) => {
      if (!field) return;
      const empty = field.type === 'checkbox' ? !field.checked : !field.value.trim();
      if (empty) {
        field.classList.add('input-error');
        // Shake animation
        field.animate
          ? field.animate(
              [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' },
               { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
              { duration: 300, iterations: 2 }
            )
          : null;
        valid = false;
      }
    });

    if (!valid) return;

    // Envoi simulé
    if (btn) { btn.textContent = 'Envoi en cours…'; btn.disabled = true; }

    setTimeout(() => {
      if (success) success.style.display = 'block';
      contactForm.reset();
      if (btn) { btn.textContent = 'Envoyer le message'; btn.disabled = false; }
    }, 1400);
  });


  /* ── 8. Smooth scroll sur les ancres internes ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ── 9. Effet parallaxe léger sur .hero__visual ── */
  window.addEventListener('scroll', () => {
    const el = document.querySelector('.hero__visual');
    if (el) el.style.transform = `translateY(${window.scrollY * 0.04}px)`;
  }, { passive: true });


  /* ── 10. Init affichage brut au chargement ── */
  const simBrutInit = document.getElementById('simBrut');
  if (simBrutInit && simSalaire) {
    const initVal = parseFloat(simSalaire.value) || 0;
    simBrutInit.textContent = initVal.toLocaleString('fr-FR') + ' €';
  }

});
