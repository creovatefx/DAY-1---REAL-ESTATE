import './../style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);

/* ========================================
   THEME TOGGLE (Dark / Light Mode)
   ======================================== */
const savedTheme = localStorage.getItem('skie-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('skie-theme', next);
}

// Desktop toggle
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

// Mobile toggle
const themeToggleMobile = document.getElementById('theme-toggle-mobile');
if (themeToggleMobile) {
  themeToggleMobile.addEventListener('click', toggleTheme);
}

/* ========================================
   SMOOTH SCROLLING (Lenis + GSAP)
   ======================================== */
const lenis = new Lenis({
  duration: 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
  direction: 'vertical',
  gestureDirection: 'vertical',
  smoothTouch: false,
  touchMultiplier: 2,
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lagSmoothing(0);

/* ========================================
   PAGE LOADER
   ======================================== */
const loader = document.getElementById('page-loader');
const loaderProgress = document.querySelector('.loader-progress');
let loadProgress = 0;
const loadInterval = setInterval(() => {
  loadProgress += Math.random() * 15 + 5;
  if (loadProgress >= 100) {
    loadProgress = 100;
    clearInterval(loadInterval);
    setTimeout(() => {
      loader.classList.add('loaded');
      initAnimations();
    }, 400);
  }
  loaderProgress.style.width = loadProgress + '%';
}, 150);


/* ========================================
   MOBILE MENU
   ======================================== */
const mobileBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileBtn && mobileMenu) {
  mobileBtn.addEventListener('click', () => {
    mobileBtn.classList.toggle('active');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileBtn.classList.remove('active');
      mobileMenu.classList.remove('open');
    });
  });
}

/* ========================================
   NAVIGATION — hide/show on scroll
   ======================================== */
const nav = document.getElementById('main-nav');
let lastScrollY = 0;

lenis.on('scroll', ({ scroll }) => {
  if (scroll > 100) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
  if (scroll > lastScrollY && scroll > 400) {
    nav.classList.add('nav-hidden');
  } else {
    nav.classList.remove('nav-hidden');
  }
  lastScrollY = scroll;
});


/* ========================================
   PROPERTY MODAL
   ======================================== */
const propertyData = {
  'glass-pavilion': {
    title: 'The Glass Pavilion',
    location: 'Beverly Hills, California',
    price: '$14,500,000',
    priceNote: '$1,208 / sq ft',
    tag: 'Featured Listing',
    image: '/images/property1.png',
    gallery: ['/images/property1.png', '/images/property1.png', '/images/property1.png', '/images/property1.png'],
    desc: 'A masterwork of transparency and light, The Glass Pavilion spans 12,000 square feet of seamless indoor-outdoor living across 3.5 meticulously landscaped acres. Designed by a Pritzker Prize-winning architect, every wall dissolves the boundary between interior luxury and the California landscape. The estate features a 60-foot infinity pool, a private vineyard, home theater, and a subterranean wine cellar housing over 3,000 bottles.',
    specs: { beds: 6, baths: 8, sqft: '12,000', lot: '3.5 Acres', year: 2022, type: 'Villa' },
    features: ['Infinity Pool', 'Wine Cellar', 'Home Theater', 'Smart Home', 'Private Vineyard', 'Guest House', 'Gym & Spa', 'Chef\'s Kitchen'],
    agent: { name: 'Sarah Edwards', initials: 'SE', role: 'Senior Property Advisor' }
  },
  'observatory': {
    title: 'Observatory Point',
    location: 'Malibu, California',
    price: '$22,000,000',
    priceNote: '$2,245 / sq ft',
    tag: 'Exclusive Listing',
    image: '/images/property2.png',
    gallery: ['/images/property2.png', '/images/property2.png', '/images/property2.png', '/images/property2.png'],
    desc: 'Perched on a dramatic clifftop overlooking the Pacific, Observatory Point offers 270° unobstructed ocean panoramas and private beach access via a dedicated funicular. The estate spans nearly 10,000 square feet across three levels, each designed to frame the horizon. Every room captures a different angle of the coast, from sunrise to sunset. This is oceanfront living at its most extraordinary.',
    specs: { beds: 5, baths: 7, sqft: '9,800', lot: '2.8 Acres', year: 2021, type: 'Coastal Estate' },
    features: ['Private Beach', 'Helipad', 'Infinity Pool', 'Guest House', 'Outdoor Kitchen', 'Elevator', 'Ocean Views', 'Smart Home'],
    agent: { name: 'James Chen', initials: 'JC', role: 'Luxury Estates Director' }
  },
  'zenith': {
    title: 'Zenith Penthouse',
    location: 'Manhattan, New York',
    price: '$31,200,000',
    priceNote: '$4,333 / sq ft',
    tag: 'New Listing',
    image: '/images/property3.png',
    gallery: ['/images/property3.png', '/images/property3.png', '/images/property3.png', '/images/property3.png'],
    desc: 'Crown the Manhattan skyline from this full-floor penthouse spanning 7,200 square feet with 360° views of Central Park, the Hudson River, and the city\'s iconic spires. Featuring 12-foot ceilings, Calacatta marble throughout, a private rooftop terrace, and a dedicated private elevator. The building offers white-glove concierge, a Michelin-starred restaurant, and a residents-only wellness spa.',
    specs: { beds: 4, baths: 5, sqft: '7,200', lot: 'Full Floor', year: 2024, type: 'Penthouse' },
    features: ['360° Views', 'Private Terrace', 'Concierge', 'Private Elevator', 'Rooftop Access', 'Doorman', 'Wine Room', 'Library'],
    agent: { name: 'Victoria Lane', initials: 'VL', role: 'Manhattan Specialist' }
  }
};

const modal = document.getElementById('property-modal');
const modalClose = document.getElementById('modal-close');

document.querySelectorAll('.btn-details').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const key = btn.dataset.property;
    const data = propertyData[key];
    if (!data) return;

    // Image
    const modalImage = document.getElementById('modal-image');
    modalImage.innerHTML = `<img src="${data.image}" alt="${data.title}" id="main-modal-img" />`;
    
    // Gallery
    const galleryContainer = document.getElementById('modal-gallery');
    if(data.gallery && data.gallery.length > 0) {
      galleryContainer.innerHTML = data.gallery.map((imgSrc, i) => `
        <div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-src="${imgSrc}">
          <img src="${imgSrc}" alt="Gallery image ${i+1}"/>
        </div>
      `).join('');
      
      // Gallery click events
      galleryContainer.querySelectorAll('.gallery-thumb').forEach(thumb => {
        thumb.addEventListener('click', function() {
          galleryContainer.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
          this.classList.add('active');
          document.getElementById('main-modal-img').src = this.dataset.src;
        });
      });
      galleryContainer.style.display = 'flex';
    } else {
      galleryContainer.style.display = 'none';
    }
    
    // Header
    document.getElementById('modal-tag').textContent = data.tag;
    document.getElementById('modal-title').textContent = data.title;
    document.getElementById('modal-location-text').textContent = data.location;
    
    // Price
    document.getElementById('modal-price').textContent = data.price;
    document.getElementById('modal-price-note').textContent = data.priceNote;
    
    // Specs bar
    const specsHtml = `
      <div class="spec-item"><span class="spec-value">${data.specs.beds}</span><span class="spec-label">Bedrooms</span></div>
      <div class="spec-item"><span class="spec-value">${data.specs.baths}</span><span class="spec-label">Bathrooms</span></div>
      <div class="spec-item"><span class="spec-value">${data.specs.sqft}</span><span class="spec-label">Sq Ft</span></div>
      <div class="spec-item"><span class="spec-value">${data.specs.lot}</span><span class="spec-label">Lot Size</span></div>
      <div class="spec-item"><span class="spec-value">${data.specs.year}</span><span class="spec-label">Year Built</span></div>
      <div class="spec-item"><span class="spec-value">${data.specs.type}</span><span class="spec-label">Type</span></div>
    `;
    document.getElementById('modal-specs').innerHTML = specsHtml;
    
    // Description
    document.getElementById('modal-desc').textContent = data.desc;

    // Features/Amenities
    const featuresHtml = data.features.map(f => `
      <span class="feature-item">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
        ${f}
      </span>
    `).join('');
    document.getElementById('modal-features').innerHTML = featuresHtml;
    
    // Agent
    document.getElementById('modal-agent-avatar').textContent = data.agent.initials;
    document.getElementById('modal-agent-name').textContent = data.agent.name;

    modal.classList.add('active');
    lenis.stop();
  });
});

if (modalClose) {
  modalClose.addEventListener('click', () => {
    modal.classList.remove('active');
    lenis.start();
  });
}
modal?.querySelector('.modal-backdrop')?.addEventListener('click', () => {
  modal.classList.remove('active');
  lenis.start();
});

/* ========================================
   ANIMATIONS — Triggered after loader
   ======================================== */
function initAnimations() {

  // Hero title word reveal
  gsap.to('.hero-title .word', {
    y: 0, opacity: 1,
    duration: 1.2,
    stagger: 0.08,
    ease: 'power3.out',
    delay: 0.3
  });

  // Hero badge, subtitle, actions
  gsap.from('.hero-badge', { y: 20, opacity: 0, duration: 0.8, ease: 'power2.out', delay: 0.8 });
  gsap.from('.hero-sub', { y: 30, opacity: 0, duration: 1, ease: 'power2.out', delay: 1 });
  gsap.from('.hero-actions', { y: 30, opacity: 0, duration: 1, ease: 'power2.out', delay: 1.2 });
  gsap.from('.hero-scroll-indicator', { opacity: 0, duration: 1, delay: 2 });

  // Hero background slow zoom
  document.querySelector('.hero-seq-canvas')?.classList.add('loaded');

  // Reveal text on scroll
  gsap.utils.toArray('.reveal-text').forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () => el.classList.add('revealed')
    });
  });

  // Section labels fade in
  gsap.utils.toArray('.section-label').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      x: -30, opacity: 0, duration: 0.8, ease: 'power2.out'
    });
  });

  // Property cards staggered reveal
  gsap.utils.toArray('.property-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 85%' },
      y: 60, opacity: 0, duration: 1,
      delay: i * 0.15,
      ease: 'power3.out'
    });
  });

  // Property card 3D tilt on hover
  document.querySelectorAll('.property-card[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-8px) perspective(1000px) rotateX(${y * -6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0) perspective(1000px) rotateX(0) rotateY(0)';
    });
  });

  // Immersive experience sections
  gsap.utils.toArray('.exp-step').forEach(step => {
    const bg = step.dataset.bg;
    if (bg) {
      step.style.backgroundImage = `url(${bg})`;
    }

    const content = step.querySelector('.exp-content');
    gsap.from(content, {
      scrollTrigger: {
        trigger: step,
        start: 'top center',
        end: 'center center',
        scrub: 1
      },
      y: 80, opacity: 0
    });
  });

  // Metric counter animation
  gsap.utils.toArray('.metric-number').forEach(el => {
    const target = parseFloat(el.dataset.target);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(el, {
          duration: 2.5,
          ease: 'power2.out',
          onUpdate: function () {
            const progress = this.progress();
            const val = target * progress;
            el.textContent = target % 1 !== 0 ? val.toFixed(1) : Math.floor(val);
          }
        });
      }
    });
  });

  // Metric cards stagger
  gsap.utils.toArray('.metric-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 85%' },
      y: 40, opacity: 0, duration: 0.8,
      delay: i * 0.1,
      ease: 'power2.out'
    });
  });

  // Testimonial cards
  gsap.utils.toArray('.testimonial-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 90%' },
      y: 40, opacity: 0, duration: 1,
      delay: i * 0.15,
      ease: 'power3.out'
    });
  });

  // Final CTA glow pulse
  gsap.to('.cta-glow', {
    scrollTrigger: { trigger: '.final-cta-section', start: 'top center' },
    scale: 1.3, opacity: 0.8, duration: 3, ease: 'power2.inOut',
    yoyo: true, repeat: -1
  });

  // Final CTA content
  gsap.from('.final-cta-content', {
    scrollTrigger: { trigger: '.final-cta-section', start: 'top 70%' },
    y: 60, opacity: 0, duration: 1.2, ease: 'power3.out'
  });

  /* ========================================
     HERO SEQUENCE SCROLL ANIMATION
     ======================================== */
  const canvas = document.getElementById('hero-seq-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const frameCount = 56;
    const currentFrame = index => `/hero-seq/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;
    const images = [];
    const seq = { frame: 0 };

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.src = currentFrame(i);
      images.push(img);
    }

    images[0].onload = renderSeq;

    function renderSeq() {
      const img = images[seq.frame];
      if (!img || !img.complete) return;
      const canvasAspect = canvas.width / canvas.height;
      const imgAspect = img.width / img.height;
      let drawWidth, drawHeight, offsetX, offsetY;

      if (canvasAspect > imgAspect) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgAspect;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
      } else {
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgAspect;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }

    function resizeCanvas() {
      const parent = canvas.parentElement;
      if(parent) {
        // High DPI canvas
        const dpr = window.devicePixelRatio || 1;
        canvas.width = parent.clientWidth * dpr;
        canvas.height = parent.clientHeight * dpr;
        ctx.scale(dpr, dpr);
        canvas.style.width = parent.clientWidth + 'px';
        canvas.style.height = parent.clientHeight + 'px';
        // Readjust logic for scaling since canvas.width/height changed
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        ctx.setTransform(1, 0, 0, 1, 0, 0); // reset scale for fallback simple resize
      } else {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      renderSeq();
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    gsap.to(seq, {
      frame: frameCount - 1,
      snap: 'frame',
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero-section',
        start: 'top top',
        end: '+=2500',
        scrub: 1.5,
        pin: true
      },
      onUpdate: () => requestAnimationFrame(renderSeq)
    });
  }
}


/* ========================================
   SMOOTH ANCHOR SCROLLING
   ======================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -72 });
    }
  });
});
