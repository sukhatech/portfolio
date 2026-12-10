// ===== STICKY HEADER & ACTIVE NAV =====
const siteHeader = document.getElementById('site-header');
const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
const sections = document.querySelectorAll('section[id]');

function updateHeaderState() {
    if (window.scrollY > 40) {
        siteHeader.classList.add('scrolled');
    } else {
        siteHeader.classList.remove('scrolled');
    }

    let currentId = 'hero';
    sections.forEach(sec => {
        const top = sec.offsetTop - 140;
        if (window.scrollY >= top) {
            currentId = sec.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
}

window.addEventListener('scroll', updateHeaderState);
updateHeaderState();

// ===== HERO MULTI-LAYER PARALLAX =====
const heroSection = document.getElementById('hero');
const heroWatermark = document.querySelector('.hero-watermark');
const heroPortraitStage = document.querySelector('.hero-portrait-stage');
const heroIntro = document.querySelector('.hero-intro');
const heroLockup = document.querySelector('.hero-name-lockup');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (heroSection && !prefersReducedMotion) {
    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;
    let currentScrollY = window.scrollY;
    let rafId = null;

    function applyHeroParallax() {
        const heroHeight = heroSection.offsetHeight || window.innerHeight;
        const clampedScroll = Math.min(Math.max(window.scrollY, 0), heroHeight * 1.2);
        const progress = Math.min(clampedScroll / heroHeight, 1);

        currentScrollY += (clampedScroll - currentScrollY) * 0.14;
        currentPointerX += (targetPointerX - currentPointerX) * 0.08;
        currentPointerY += (targetPointerY - currentPointerY) * 0.08;

        // Background watermark: deepest plane
        if (heroWatermark) {
            heroWatermark.style.setProperty('--wm-x', `${(-currentPointerX * 14).toFixed(2)}px`);
            heroWatermark.style.setProperty('--wm-y', `${(currentScrollY * 0.36 - currentPointerY * 8).toFixed(2)}px`);
            heroWatermark.style.setProperty('--wm-scale', (1 + progress * 0.06).toFixed(4));
            heroWatermark.style.opacity = (1 - progress * 0.55).toFixed(3);
        }

        // Portrait cutout: midground plane
        if (heroPortraitStage) {
            heroPortraitStage.style.setProperty('--portrait-x', `${(currentPointerX * 12).toFixed(2)}px`);
            heroPortraitStage.style.setProperty('--portrait-y', `${(currentScrollY * 0.18 + currentPointerY * 7).toFixed(2)}px`);
            heroPortraitStage.style.setProperty('--portrait-scale', (1 + progress * 0.03).toFixed(4));
        }

        // Intro text & lower-left name lockup: foreground planes
        if (heroIntro) {
            heroIntro.style.setProperty('--intro-x', `${(currentPointerX * 16).toFixed(2)}px`);
            heroIntro.style.setProperty('--intro-y', `${(-currentScrollY * 0.12 + currentPointerY * 10).toFixed(2)}px`);
            heroIntro.style.opacity = Math.max(0, 1 - progress * 1.25).toFixed(3);
        }

        if (heroLockup) {
            heroLockup.style.setProperty('--lockup-x', `${(currentPointerX * 20).toFixed(2)}px`);
            heroLockup.style.setProperty('--lockup-y', `${(-currentScrollY * 0.22 + currentPointerY * 12).toFixed(2)}px`);
            heroLockup.style.opacity = Math.max(0, 1 - progress * 1.1).toFixed(3);
        }

        const settled =
            Math.abs(clampedScroll - currentScrollY) < 0.1 &&
            Math.abs(targetPointerX - currentPointerX) < 0.001 &&
            Math.abs(targetPointerY - currentPointerY) < 0.001;

        if (!settled) {
            rafId = requestAnimationFrame(applyHeroParallax);
        } else {
            rafId = null;
        }
    }

    function scheduleParallax() {
        if (!rafId) {
            rafId = requestAnimationFrame(applyHeroParallax);
        }
    }

    window.addEventListener('scroll', () => {
        if (window.scrollY <= heroSection.offsetHeight + 160) {
            scheduleParallax();
        }
    }, { passive: true });

    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        targetPointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        targetPointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        scheduleParallax();
    });

    heroSection.addEventListener('mouseleave', () => {
        targetPointerX = 0;
        targetPointerY = 0;
        scheduleParallax();
    });
}

// ===== FULLSCREEN DARK MENU OVERLAY =====
const menuToggle = document.getElementById('menu-toggle');
const menuClose = document.getElementById('menu-close');
const fullscreenMenu = document.getElementById('fullscreen-menu');
const menuLinks = document.querySelectorAll('.menu-big-link');

function openMenu() {
    fullscreenMenu.classList.add('open');
    fullscreenMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
}

function closeMenu() {
    fullscreenMenu.classList.remove('open');
    fullscreenMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
}

menuToggle.addEventListener('click', openMenu);
menuClose.addEventListener('click', closeMenu);
menuLinks.forEach(link => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fullscreenMenu.classList.contains('open')) {
        closeMenu();
    }
});

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, Math.min(index * 40, 160));
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

// ===== STAT COUNTERS =====
const counterEls = document.querySelectorAll('.counter');
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10) || 0;
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 25));
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = current;
        }, 45);
        counterObserver.unobserve(el);
    });
}, { threshold: 0.4 });

counterEls.forEach(el => counterObserver.observe(el));

// ===== SERVICE VISUAL SLIDER DOTS =====
document.querySelectorAll('.service-preview-box').forEach(box => {
    const dots = box.querySelectorAll('.s-dot');
    const visual = box.querySelector('.service-visual');
    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            dots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            visual.style.filter = idx === 1 ? 'contrast(1.08) hue-rotate(-8deg)' : '';
            visual.style.transform = idx === 1 ? 'scale(1.02)' : '';
        });
    });
});

// ===== COLLABORATION PLANS TOGGLE =====
const planData = {
    frontend: {
        badge: 'UI & INTERACTION',
        title: 'FRONTEND WEB EXPERIENCE',
        timeline: 'Responsive UI Build',
        codebase: 'Semantic HTML / React',
        stack: 'HTML5 + CSS3 + JS / React 19',
        scopeBadge: 'FRONTEND FOCUS',
        highlight: 'Pixel-Clean UI<span>/Responsive</span>',
        features: [
            'Responsive Mobile-First Layouts',
            'Modern CSS Grid & Smooth Animations',
            'Interactive JavaScript & React Components',
            'SEO-Friendly Semantic Markup',
            'Clean Cross-Browser Compatibility'
        ]
    },
    project: {
        badge: 'COMPLETE PACKAGE',
        title: 'MERN FULL-STACK BUILD',
        timeline: 'End-to-End Web App',
        codebase: 'Clean Modular Repo',
        stack: 'React 19 + Node + MongoDB',
        scopeBadge: 'CUSTOM SCOPE',
        highlight: 'Ready to Build<span>/Project</span>',
        features: [
            'Responsive UI with Tailwind CSS 4',
            'REST API with Express 5 & MongoDB',
            'JWT Auth & Security Middleware',
            'Interactive Dashboards & Forms',
            'Clean GitHub Documentation'
        ]
    }
};

const toggleBtns = document.querySelectorAll('.plan-toggle .toggle-btn');
const planBadge = document.getElementById('plan-badge');
const planTitle = document.getElementById('plan-title');
const planTimeline = document.getElementById('plan-timeline');
const planCodebase = document.getElementById('plan-codebase');
const planStack = document.getElementById('plan-stack');
const planScopeBadge = document.getElementById('plan-scope-badge');
const planHighlight = document.getElementById('plan-highlight');
const planFeatures = document.getElementById('plan-features');

toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode === 'sprint' ? 'frontend' : 'project';
        toggleBtns.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const d = planData[mode];
        planBadge.textContent = d.badge;
        planTitle.textContent = d.title;
        planTimeline.textContent = d.timeline;
        planCodebase.textContent = d.codebase;
        planStack.textContent = d.stack;
        planScopeBadge.textContent = d.scopeBadge;
        planHighlight.innerHTML = d.highlight;
        planFeatures.innerHTML = d.features.map(item => `<li><span>↗</span> ${item}</li>`).join('');
    });
});

// ===== FAQ ACCORDION =====
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    const icon = item.querySelector('.faq-icon');
    btn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(other => {
            other.classList.remove('active');
            other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            other.querySelector('.faq-icon').textContent = '+';
        });
        if (!isActive) {
            item.classList.add('active');
            btn.setAttribute('aria-expanded', 'true');
            icon.textContent = '−';
        }
    });
});

// ===== TOAST & FORMS =====
const toast = document.getElementById('toast');
let toastTimer;

function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('c-name').value.trim();
        const email = document.getElementById('c-email').value.trim();
        const message = document.getElementById('c-message').value.trim();

        const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:sukhabarik3@gmail.com?subject=${subject}&body=${body}`;
        showToast('Opening your email client to send message to sukhabarik3@gmail.com');
        contactForm.reset();
    });
}

const footerForm = document.getElementById('footer-form');
if (footerForm) {
    footerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('quick-email').value.trim();
        showToast(`Thanks! Reach out anytime at sukhabarik3@gmail.com (${email})`);
        footerForm.reset();
    });
}
