/* ============================================================
   script.js — Portfolio interactivity
   ============================================================

   Contenido:
   1. Menú hamburguesa (responsive)
   2. Navbar — efecto scroll (clase .scrolled)
   3. Smooth scroll a secciones
   4. Actualización automática del año en el footer
   5. Animación de entrada con IntersectionObserver
   6. Partículas de fondo sutiles (canvas)

============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     1. MENÚ HAMBURGUESA
  ---------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
      // Evitar scroll del body cuando el menú está abierto
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Cerrar al hacer clic en un enlace
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Cerrar al presionar Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ----------------------------------------------------------
     2. NAVBAR — EFECTO SCROLL
  ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  if (navbar) {
    const handleScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Ejecutar al cargar
  }

  /* ----------------------------------------------------------
     3. SMOOTH SCROLL
     (El CSS `scroll-behavior: smooth` lo maneja nativamente,
      pero este script añade offset para compensar la navbar fija)
  ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navbarHeight = navbar ? navbar.offsetHeight : 0;
      const targetY = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 16;

      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     4. AÑO ACTUAL EN EL FOOTER
  ---------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ----------------------------------------------------------
     5. ANIMACIÓN DE ENTRADA — IntersectionObserver
        Añade la clase .visible a elementos con .fade-in
        cuando entran en el viewport.
  ---------------------------------------------------------- */

  // Inyectar estilos de animación dinámicamente
  const style = document.createElement('style');
  style.textContent = `
    .fade-in {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.55s cubic-bezier(0.4, 0, 0.2, 1),
                  transform 0.55s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .fade-in.visible {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);

  // Aplicar .fade-in a los elementos que queremos animar
  const animTargets = document.querySelectorAll(
    '.project-card, .skills-card, .exp-item, .edu-item, .cv-card, .hero-text, .hero-photo-wrapper'
  );

  animTargets.forEach((el, i) => {
    el.classList.add('fade-in');
    // Escalonamiento sutil
    el.style.transitionDelay = `${(i % 4) * 0.07}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Una sola vez
      }
    });
  }, { threshold: 0.12 });

  animTargets.forEach(el => observer.observe(el));

  /* ----------------------------------------------------------
     6. CANVAS — PARTÍCULAS DE FONDO SUTILES
        Puntos pequeños que se mueven lentamente para
        dar profundidad al fondo oscuro.
  ---------------------------------------------------------- */
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  Object.assign(canvas.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '0',
    opacity: '0.35',
  });
  document.body.insertBefore(canvas, document.body.firstChild);

  // Asegurarnos de que el main quede encima
  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  const navEl = document.getElementById('navbar');
  [mainEl, footerEl, navEl].forEach(el => {
    if (el) el.style.position = 'relative';
  });

  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  const PARTICLE_COUNT = 80;
  const COLORS = ['#c49a6c', '#87542f', '#a8b89a'];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.r  = Math.random() * 1.2 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.18;
      this.vy = (Math.random() - 0.5) * 0.18;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.alpha = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();

});
