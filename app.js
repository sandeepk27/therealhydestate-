/* ==========================================================================
   therealhydestate — Interactive Experience & Mandate Pitch Logic
   ========================================================================== */

(() => {
  const WHATSAPP_NUMBER = '919000000000';

  const PROJECTS = [
    {
      id: 'deccan-business-tower',
      title: 'Deccan Business Tower',
      category: 'Commercial',
      badge: 'Pre-Leased Grade A',
      location: 'Financial District · Nanakramguda',
      image: 'assets/images/project-commercial.jpg',
      entry: '₹42 Lakhs',
      yieldTarget: '8.5% – 9.2% p.a.',
      status: 'Ready / Active Leasing',
      rera: 'TS-RERA Verified',
      desc: 'Institutional-grade commercial floorplates designed for IT & BFSI tenants with managed facility operations and lock-in lease structures.',
      highlights: ['Maintenance-Free Asset Management', '15 Min to Rajiv Gandhi Intl Airport', 'LEED Gold Facade', 'Corporate Tenant Pipeline']
    },
    {
      id: 'kokapet-courtyard-villas',
      title: 'The Courtyard Residences',
      category: 'Residential',
      badge: 'Private Mandate',
      location: 'Kokapet · Neopolis Belt',
      image: 'assets/images/project-villa.jpg',
      entry: '₹3.40 Cr',
      yieldTarget: '12% – 14% Apprec.',
      status: 'Handover Q4 2026',
      rera: 'HMDA & RERA Approved',
      desc: 'Low-density lime-washed courtyard residences centered around natural cross-ventilation, travertine stone finishes, and private garden decks.',
      highlights: ['Only 48 Courtyard Homes', '20,000 sq.ft Resident Clubhouse', 'ORR Exit 2 Connectivity', 'Dedicated NRI Concierge']
    },
    {
      id: 'nanakramguda-suites',
      title: 'Veranda Executive Suites',
      category: 'Serviced Suites',
      badge: 'Managed Yield',
      location: 'Gachibowli · ISB Road',
      image: 'assets/images/project-suites.jpg',
      entry: '₹38 Lakhs',
      yieldTarget: '8.8% Est. Yield',
      status: 'Operational',
      rera: 'Commercial RERA',
      desc: 'Fully furnished boutique serviced studios catering to visiting executives, founders, and long-stay corporate consultants near Financial District.',
      highlights: ['Turnkey Interior Fit-Out', 'Hospitality Operator Managed', 'Zero Tenant Hunt', 'Quarterly Payout Ledger']
    },
    {
      id: 'shankarpally-sovereign-plots',
      title: 'Sovereign Avenue Plots',
      category: 'Open Plots',
      badge: 'HMDA Layout',
      location: 'Shankarpally · West Growth Corridor',
      image: 'assets/images/project-plots.jpg',
      entry: '₹32 Lakhs',
      yieldTarget: '15%+ Land Growth',
      status: 'Clear Title · Ready',
      rera: 'HMDA Final Layout',
      desc: 'Tree-lined stone-paved plotted enclave featuring underground cabling, avenue plantations, and proximity to Neopolis & Mokila villa hubs.',
      highlights: ['100% Clear Link Documents', '40ft & 60ft Internal Roads', 'Underground Drainage & Power', 'Immediate Registration']
    },
    {
      id: 'shamshabad-aero-plaza',
      title: 'Aero Gateway Commercial',
      category: 'Commercial',
      badge: 'High Velocity',
      location: 'Shamshabad · Airport Corridor',
      image: 'assets/images/project-commercial.jpg',
      entry: '₹36 Lakhs',
      yieldTarget: '9.0% Projected',
      status: 'Under Construction',
      rera: 'TS-RERA Approved',
      desc: 'Strategic commercial suites positioned near the Shamshabad aero-city and logistics hub, engineered for low-ticket passive real estate entry.',
      highlights: ['Low Entry Capital', 'Airport Metro Alignment', 'Managed Leasing Desk', 'High Capital Appreciation']
    },
    {
      id: 'chevella-stone-grove',
      title: 'Stone Grove Farmland',
      category: 'Farmland',
      badge: 'Weekend Estate',
      location: 'Chevella · Moinabad Belt',
      image: 'assets/images/project-plots.jpg',
      entry: '₹48 Lakhs',
      yieldTarget: '14% Land Horizon',
      status: 'Managed Plots',
      rera: 'Clear Passbook Title',
      desc: 'Serene quarter-acre farmland retreats bordered by native trees, drip-irrigated orchards, and a minimalist sandstone weekend pavilion.',
      highlights: ['24/7 Estate Security', 'Native Fruit & Timber', '45 Min from Gachibowli', 'Turnkey Farm Care']
    }
  ];

  const SPECIALISTS = [
    {
      initials: 'AR',
      name: 'Aarav Reddy',
      role: 'Managing Partner · Mandates',
      quote: '“Every developer project deserves positioning that reflects the craftsmanship put into its concrete and stone.”',
      focus: 'Developer Launches · Kokapet & Financial District'
    },
    {
      initials: 'SN',
      name: 'Sahana Nair',
      role: 'Commercial & Yield Advisor',
      quote: '“Smart commercial real estate is never loud—it simply lets occupancy and lease covenants speak.”',
      focus: 'Grade-A Offices · Shamshabad & HITEC City'
    },
    {
      initials: 'KV',
      name: 'Karthik Varma',
      role: 'Director · Plotted & Land',
      quote: '“Clarity of title and infrastructure proximity determine whether land compounds quietly over a decade.”',
      focus: 'HMDA Layouts · Shankarpally & Chevella'
    },
    {
      initials: 'MR',
      name: 'Meera Rao',
      role: 'NRI & Private Client Lead',
      quote: '“Our global clients want calm transparency—verified documents, honest numbers, and zero sales friction.”',
      focus: 'NRI Portfolio Advisory · West Hyderabad'
    },
    {
      initials: 'DT',
      name: 'Devansh Thakur',
      role: 'Digital Demand & Growth Lead',
      quote: '“Targeted storytelling brings qualified buyers to the site gate before a single brochure is printed.”',
      focus: 'Meta, Instagram & HNI Lead Architecture'
    }
  ];

  const REVIEWS = [
    {
      quote: '“therealhydestate brought a calm, focused approach to our Kokapet launch. Their digital presentation brought more genuine site visits in six weeks than traditional brokers did in months.”',
      author: 'Vikramaditya Rao',
      meta: 'Managing Director, Boutique Residences · Kokapet'
    },
    {
      quote: '“As an NRI investor evaluating Hyderabad from Singapore, the clarity of their RERA dossiers and yield breakdowns made our commercial suite allocation effortless.”',
      author: 'Ananya Deshmukh',
      meta: 'Private Investor · Financial District'
    },
    {
      quote: '“Rarely do you meet a mandate partner who understands both architectural aesthetics and disciplined cost-per-booking metrics. They feel like an extension of our leadership team.”',
      author: 'Pranav Kulkarni',
      meta: 'Partner, Sovereign Land Ventures · Shankarpally'
    }
  ];

  /* ------------------------------------------------------------------------
     0. Architectural Logo Entrance Flow
     ------------------------------------------------------------------------ */
  const introCurtain = document.getElementById('introCurtain');
  const introStage = document.getElementById('introStage');
  const introSkipBtn = document.getElementById('introSkipBtn');
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let introDismissed = false;
  function dismissIntro() {
    if (introDismissed) return;
    introDismissed = true;

    if (introStage) {
      introStage.classList.add('is-shrinking');
    }

    window.setTimeout(() => {
      document.body.classList.remove('is-intro-locked');
      document.body.classList.add('is-entered');
      document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('is-visible'));

      if (introCurtain) {
        introCurtain.classList.add('is-leaving');
        window.setTimeout(() => {
          introCurtain.classList.add('is-gone');
        }, 900);
      }
    }, 380);
  }

  if (introCurtain && !prefersReducedMotion) {
    document.body.classList.add('is-intro-locked');
    const autoTimer = window.setTimeout(dismissIntro, 2100);

    if (introSkipBtn) {
      introSkipBtn.addEventListener('click', () => {
        window.clearTimeout(autoTimer);
        dismissIntro();
      });
    }
    introCurtain.addEventListener('click', (e) => {
      if (e.target === introCurtain) {
        window.clearTimeout(autoTimer);
        dismissIntro();
      }
    });
  } else {
    document.body.classList.add('is-entered');
    document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('is-visible'));
    if (introCurtain) introCurtain.classList.add('is-gone');
  }

  /* ------------------------------------------------------------------------
     1. Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     3. Filterable Projects + Modal
     ------------------------------------------------------------------------ */
  const projectsGrid = document.getElementById('projectsGrid');
  const filterButtons = document.querySelectorAll('#projects .filter-tab');
  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalImg = document.getElementById('modalImg');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalLocation = document.getElementById('modalLocation');
  const modalDesc = document.getElementById('modalDesc');
  const modalMetrics = document.getElementById('modalMetrics');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalWhatsappBtn = document.getElementById('modalWhatsappBtn');
  const modalBookBtn = document.getElementById('modalBookBtn');
  const inquirySelect = document.getElementById('inquirySelect');

  let activeProject = null;

  function renderProjects(filter = 'all') {
    if (!projectsGrid) return;
    const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

    projectsGrid.innerHTML = list
      .map(
        (p) => `
        <article class="project-card">
          <div class="project-thumb">
            <img src="${p.image}" alt="${p.title}" loading="lazy" />
            <span class="project-badge">${p.badge}</span>
          </div>
          <div class="project-body">
            <div class="project-location">${p.location}</div>
            <h3 class="project-title">${p.title}</h3>
            <p class="project-desc">${p.desc}</p>
            <div class="project-stats">
              <div>
                <span class="project-stat-label">Starting Ticket</span>
                <span class="project-stat-val">${p.entry}</span>
              </div>
              <div>
                <span class="project-stat-label">Target Return</span>
                <span class="project-stat-val">${p.yieldTarget}</span>
              </div>
            </div>
            <div class="project-actions">
              <button type="button" class="text-link-btn" data-project-id="${p.id}">
                View Mandate Brief <span>→</span>
              </button>
              <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hi therealhydestate, please share the brochure & details for ${p.title} (${p.location}).`
              )}" target="_blank" rel="noopener" class="social-pill social-wa" title="Inquire on WhatsApp" aria-label="Inquire about ${p.title} on WhatsApp">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </a>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    projectsGrid.querySelectorAll('[data-project-id]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.projectId));
    });
  }

  function openProjectModal(projectId) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project || !modal) return;
    activeProject = project;

    modalImg.src = project.image;
    modalImg.alt = project.title;
    modalCategory.textContent = `${project.category} · ${project.badge}`;
    modalTitle.textContent = project.title;
    modalLocation.textContent = project.location;
    modalDesc.textContent = project.desc;

    modalMetrics.innerHTML = `
      <div class="modal-metric-box"><span>Entry Ticket</span><strong>${project.entry}</strong></div>
      <div class="modal-metric-box"><span>Projected Yield</span><strong>${project.yieldTarget}</strong></div>
      <div class="modal-metric-box"><span>Status</span><strong>${project.status}</strong></div>
      <div class="modal-metric-box"><span>Compliance</span><strong>${project.rera}</strong></div>
    `;

    modalHighlights.innerHTML = project.highlights
      .map((h) => `<span class="highlight-chip">${h}</span>`)
      .join('');

    modalWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hi therealhydestate, I would like the RERA dossier & floor plans for ${project.title}.`
    )}`;

    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderProjects(btn.dataset.filter);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeProjectModal();
    }
  });

  if (modalBookBtn) {
    modalBookBtn.addEventListener('click', () => {
      if (activeProject && inquirySelect) {
        const match = Array.from(inquirySelect.options).find(
          (o) => o.value === activeProject.title
        );
        if (match) inquirySelect.value = match.value;
      }
      closeProjectModal();
      document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  renderProjects('all');

  /* ------------------------------------------------------------------------
     4. Interactive ROI & Investment Yield Estimator
     ------------------------------------------------------------------------ */
  const assetPills = document.querySelectorAll('#assetTypePills .filter-tab');
  const capitalRange = document.getElementById('capitalRange');
  const horizonRange = document.getElementById('horizonRange');
  const capitalVal = document.getElementById('capitalVal');
  const horizonVal = document.getElementById('horizonVal');
  const projectedTotal = document.getElementById('projectedTotal');
  const projectedNote = document.getElementById('projectedNote');
  const annualYieldVal = document.getElementById('annualYieldVal');
  const capitalGrowthVal = document.getElementById('capitalGrowthVal');
  const shareProjectionBtn = document.getElementById('shareProjectionBtn');

  let currentYieldRate = 0.085;
  let currentAppRate = 0.09;
  let currentAssetLabel = 'Commercial & Suites';

  function formatINR(lakhs) {
    if (lakhs >= 100) {
      return `₹${(lakhs / 100).toFixed(2)} Cr`;
    }
    return `₹${Math.round(lakhs)} Lakhs`;
  }

  function updateEstimator() {
    if (!capitalRange || !horizonRange) return;
    const capitalLakhs = Number(capitalRange.value);
    const years = Number(horizonRange.value);

    capitalVal.textContent = formatINR(capitalLakhs);
    horizonVal.textContent = `${years} Years`;

    const appreciatedAsset = capitalLakhs * Math.pow(1 + currentAppRate, years);
    const annualLease = capitalLakhs * currentYieldRate;
    const cumulativeLease = annualLease * years;
    const blendedTotal = appreciatedAsset + cumulativeLease;
    const growthOnly = appreciatedAsset - capitalLakhs;

    projectedTotal.textContent = formatINR(blendedTotal);
    projectedNote.textContent = `Estimated blended value (${currentAssetLabel}) over ${years} years`;
    annualYieldVal.textContent = currentYieldRate > 0 ? `₹${annualLease.toFixed(2)} L / yr` : 'Land Banking (0% Rent)';
    capitalGrowthVal.textContent = `+${formatINR(growthOnly)}`;

    const summaryText = `Hi therealhydestate, I ran a ${years}-year projection for ${currentAssetLabel} with ${formatINR(
      capitalLakhs
    )} capital (Est. Blended Value: ${formatINR(blendedTotal)}). Let's discuss matching Hyderabad mandates.`;
    shareProjectionBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryText)}`;
  }

  assetPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      assetPills.forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      currentYieldRate = Number(pill.dataset.yield);
      currentAppRate = Number(pill.dataset.app);
      currentAssetLabel = pill.dataset.label;
      updateEstimator();
    });
  });

  if (capitalRange) capitalRange.addEventListener('input', updateEstimator);
  if (horizonRange) horizonRange.addEventListener('input', updateEstimator);
  updateEstimator();

  /* ------------------------------------------------------------------------
     5. Specialists Carousel
     ------------------------------------------------------------------------ */
  const specialistsTrack = document.getElementById('specialistsTrack');
  const prevSpecialist = document.getElementById('prevSpecialist');
  const nextSpecialist = document.getElementById('nextSpecialist');
  let specialistOffset = 0;

  function renderSpecialists() {
    if (!specialistsTrack) return;
    const visible = [];
    for (let i = 0; i < 3; i++) {
      visible.push(SPECIALISTS[(specialistOffset + i) % SPECIALISTS.length]);
    }
    specialistsTrack.innerHTML = visible
      .map(
        (s) => `
        <article class="specialist-card">
          <div>
            <div class="specialist-top">
              <div class="specialist-monogram">${s.initials}</div>
              <div>
                <h3 class="specialist-name">${s.name}</h3>
                <div class="specialist-role">${s.role}</div>
              </div>
            </div>
            <p class="specialist-quote" style="margin-top:18px;">${s.quote}</p>
          </div>
          <div class="specialist-focus">${s.focus}</div>
        </article>
      `
      )
      .join('');
  }

  if (prevSpecialist) {
    prevSpecialist.addEventListener('click', () => {
      specialistOffset = (specialistOffset - 1 + SPECIALISTS.length) % SPECIALISTS.length;
      renderSpecialists();
    });
  }
  if (nextSpecialist) {
    nextSpecialist.addEventListener('click', () => {
      specialistOffset = (specialistOffset + 1) % SPECIALISTS.length;
      renderSpecialists();
    });
  }
  renderSpecialists();

  /* ------------------------------------------------------------------------
     6. Testimonials Switcher
     ------------------------------------------------------------------------ */
  const tQuote = document.getElementById('testimonialQuote');
  const tAuthor = document.getElementById('testimonialAuthor');
  const tMeta = document.getElementById('testimonialMeta');
  const prevReview = document.getElementById('prevReview');
  const nextReview = document.getElementById('nextReview');
  let reviewIdx = 0;

  function renderReview() {
    if (!tQuote) return;
    const r = REVIEWS[reviewIdx];
    tQuote.textContent = r.quote;
    tAuthor.textContent = r.author;
    tMeta.textContent = r.meta;
  }

  if (prevReview) {
    prevReview.addEventListener('click', () => {
      reviewIdx = (reviewIdx - 1 + REVIEWS.length) % REVIEWS.length;
      renderReview();
    });
  }
  if (nextReview) {
    nextReview.addEventListener('click', () => {
      reviewIdx = (reviewIdx + 1) % REVIEWS.length;
      renderReview();
    });
  }

  /* ------------------------------------------------------------------------
     7. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('#faqList .faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Private Visit & Mandate Pitch Form
     ------------------------------------------------------------------------ */
  const visitForm = document.getElementById('visitForm');
  const visitDate = document.getElementById('visitDate');
  const formFeedback = document.getElementById('formFeedback');
  const sendWhatsAppForm = document.getElementById('sendWhatsAppForm');

  if (visitDate) {
    const today = new Date().toISOString().split('T')[0];
    visitDate.min = today;
    visitDate.value = today;
  }

  function buildFormSummary() {
    const name = document.getElementById('fullName')?.value.trim() || 'Partner';
    const phone = document.getElementById('phoneInput')?.value.trim() || 'Not provided';
    const email = document.getElementById('emailInput')?.value.trim() || 'Not provided';
    const date = visitDate?.value || 'Flexible';
    const topic = inquirySelect?.value || 'Project Mandate Pitch';
    const notes = document.getElementById('notesInput')?.value.trim() || '—';

    return `Hi therealhydestate, I'd like to schedule a consultation.\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nTopic: ${topic}\nPreferred Date: ${date}\nNotes: ${notes}`;
  }

  if (visitForm) {
    visitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('fullName')?.value.trim();
      const topic = inquirySelect?.value;
      formFeedback.textContent = `Thank you, ${name}. Your consultation request for "${topic}" has been noted. Our Hyderabad advisory desk will reach out shortly, or click "Send via WhatsApp" for instant confirmation.`;
      formFeedback.classList.add('is-visible');
    });
  }

  if (sendWhatsAppForm) {
    sendWhatsAppForm.addEventListener('click', () => {
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildFormSummary())}`;
      window.open(url, '_blank', 'noopener');
    });
  }
})();
