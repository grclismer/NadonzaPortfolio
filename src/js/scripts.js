// Portfolio Website Scripts
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const featuredProjects = [
    {
        title: 'Flower Arrangement Event Booking and Inventory Management System with Gemini AI-Assisted Image Analysis',
        category: 'CAPSTONE · 2025–2026',
        role: 'Lead Programmer',
        context: 'Raflora Enterprise',
        description: 'A capstone system for flower arrangement event bookings and inventory management, with Gemini AI-assisted image analysis.',
        tags: ['Gemini AI', 'Image analysis', 'Event booking', 'Inventory'],
        repository: 'https://github.com/grclismer/RafloraEnterprise',
        screenshots: [
            { src: '/projects/Raflora%20Enterprise/raflora-1.png', alt: 'Raflora Enterprises home page' },
            { src: '/projects/Raflora%20Enterprise/raflora-2.png', alt: 'Raflora Enterprises about page' },
            { src: '/projects/Raflora%20Enterprise/raflora-3.png', alt: 'Raflora Enterprises gallery page' }
        ]
    },
    {
        title: 'Student Concern Submission and Tracking System',
        category: 'HACKATHON · 2025–2026',
        role: 'Lead Programmer',
        context: 'Global Reciprocal Colleges',
        description: 'A school project for submitting student concerns and following their progress.',
        tags: ['Student submissions', 'Concern tracking', 'School project'],
        repository: 'https://github.com/grclismer/ConcernTracker',
        screenshots: [
            { src: '/projects/ConcernTrack/concerntrack-1.png', alt: 'Concern Tracker dashboard' },
            { src: '/projects/ConcernTrack/concerntrack-2.png', alt: 'Concern Tracker concern management' },
            { src: '/projects/ConcernTrack/concerntrack-3.png', alt: 'Concern Tracker project interface' }
        ]
    },
    {
        title: 'SocialMedia-Konek',
        category: 'MOBILE APP',
        role: 'Developer',
        context: 'Android / APK',
        description: 'A mobile social platform connecting users through post feeds and user profiles.',
        tags: ['Flutter', 'Dart', 'Social platform'],
        repository: 'https://github.com/grclismer/AMC-KONEK',
        screenshots: [
            { src: '/projects/Konek_App/konek-1.jpg', alt: 'SocialMedia-Konek mobile app screen' },
            { src: '/projects/Konek_App/konek-2.jpg', alt: 'SocialMedia-Konek social feed' },
            { src: '/projects/Konek_App/konek-3.jpg', alt: 'SocialMedia-Konek user profile' }
        ]
    },
    {
        title: 'E-Commerce App',
        category: 'MOBILE APP',
        role: 'Developer',
        context: 'Android / APK',
        description: 'A mobile shopping app with a product catalog, cart, and checkout flow.',
        tags: ['Flutter', 'Dart', 'E-commerce'],
        repository: 'https://github.com/grclismer/PaymentApp',
        screenshots: [
            { src: '/projects/Ecommerce_App/eccomerce-1.jpg', alt: 'E-Commerce app product catalog' },
            { src: '/projects/Ecommerce_App/Ecommerce-2.jpg', alt: 'E-Commerce app shopping screen' }
        ]
    }
];

function renderFeaturedProjects() {
    const container = document.getElementById('featured-projects-container');
    if (!container) return;

    featuredProjects.forEach((project, index) => {
        const card = document.createElement('article');
        card.className = 'card project-card project-flip-card';
        card.setAttribute('aria-label', `${project.title} project card`);

        const cardInner = document.createElement('div');
        cardInner.className = 'project-card-inner';

        const front = document.createElement('div');
        front.className = 'project-card-face project-card-front';
        front.tabIndex = 0;
        front.setAttribute('aria-label', `${project.title} screenshots. Click to view project details.`);

        const gallery = document.createElement('div');
        gallery.className = 'project-screenshots';
        if (project.category === 'MOBILE APP') {
            gallery.classList.add('project-screenshots-mobile');
        }
        gallery.setAttribute('aria-label', `${project.title} screenshots`);
        gallery.setAttribute('role', 'group');
        gallery.setAttribute('aria-roledescription', 'carousel');

        if (project.screenshots.length > 0) {
            const track = document.createElement('div');
            track.className = 'project-screenshot-track';

            project.screenshots.forEach(screenshot => {
                const image = document.createElement('img');
                image.src = screenshot.src;
                image.alt = screenshot.alt;
                image.loading = 'lazy';
                image.draggable = false;
                image.className = 'project-screenshot';
                track.appendChild(image);
            });

            gallery.appendChild(track);

            if (project.screenshots.length > 1) {
                let activeScreenshot = 0;
                const controls = document.createElement('div');
                controls.className = 'project-carousel-controls';
                controls.setAttribute('aria-label', 'Screenshot controls');

                const previousButton = document.createElement('button');
                previousButton.className = 'project-carousel-arrow project-carousel-previous';
                previousButton.type = 'button';
                previousButton.setAttribute('aria-label', `Previous ${project.title} screenshot`);
                previousButton.innerHTML = '<i class="fas fa-chevron-left" aria-hidden="true"></i>';

                const nextButton = document.createElement('button');
                nextButton.className = 'project-carousel-arrow project-carousel-next';
                nextButton.type = 'button';
                nextButton.setAttribute('aria-label', `Next ${project.title} screenshot`);
                nextButton.innerHTML = '<i class="fas fa-chevron-right" aria-hidden="true"></i>';

                const counter = document.createElement('span');
                counter.className = 'project-carousel-counter';
                counter.setAttribute('aria-live', 'polite');

                const indicators = document.createElement('div');
                indicators.className = 'project-carousel-indicators';

                const indicatorButtons = project.screenshots.map((screenshot, index) => {
                    const indicator = document.createElement('button');
                    indicator.className = 'project-carousel-indicator';
                    indicator.type = 'button';
                    indicator.setAttribute('aria-label', `Show ${project.title} screenshot ${index + 1}`);
                    indicators.appendChild(indicator);
                    return indicator;
                });

                const updateCarousel = index => {
                    activeScreenshot = (index + project.screenshots.length) % project.screenshots.length;
                    track.style.transform = `translateX(-${activeScreenshot * 100}%)`;
                    counter.textContent = `${activeScreenshot + 1} / ${project.screenshots.length}`;

                    indicatorButtons.forEach((indicator, indicatorIndex) => {
                        const isActive = indicatorIndex === activeScreenshot;
                        indicator.classList.toggle('is-active', isActive);
                        indicator.setAttribute('aria-current', isActive ? 'true' : 'false');
                    });
                };

                previousButton.addEventListener('click', () => updateCarousel(activeScreenshot - 1));
                nextButton.addEventListener('click', () => updateCarousel(activeScreenshot + 1));
                indicatorButtons.forEach((indicator, index) => {
                    indicator.addEventListener('click', () => updateCarousel(index));
                });

                let touchStartX = 0;
                let suppressFlipUntil = 0;
                gallery.addEventListener('touchstart', event => {
                    touchStartX = event.changedTouches[0].clientX;
                }, { passive: true });
                gallery.addEventListener('touchend', event => {
                    const swipeDistance = event.changedTouches[0].clientX - touchStartX;
                    if (Math.abs(swipeDistance) < 45) return;
                    suppressFlipUntil = Date.now() + 350;
                    updateCarousel(activeScreenshot + (swipeDistance < 0 ? 1 : -1));
                }, { passive: true });
                gallery.addEventListener('click', event => {
                    if (Date.now() < suppressFlipUntil) {
                        event.stopPropagation();
                    }
                });

                controls.append(previousButton, nextButton, counter, indicators);
                gallery.appendChild(controls);
                updateCarousel(0);
            }
        } else {
            gallery.classList.add('project-screenshots-placeholder');
            gallery.textContent = 'Screenshots coming soon';
        }

        const category = document.createElement('span');
        category.className = 'tag project-category';
        category.textContent = project.category;
        gallery.appendChild(category);

        front.appendChild(gallery);

        const back = document.createElement('div');
        back.className = 'project-card-face project-card-back';
        back.tabIndex = 0;
        back.setAttribute('aria-label', `${project.title} details. Click to return to screenshots.`);
        back.setAttribute('aria-hidden', 'true');
        back.inert = true;

        const backHeader = document.createElement('div');
        backHeader.className = 'project-card-back-header';

        const projectNumber = document.createElement('span');
        projectNumber.className = 'project-card-number';
        projectNumber.textContent = `PROJECT ${String(index + 1).padStart(2, '0')}`;

        const title = document.createElement('h3');
        title.className = 'card-title';
        title.textContent = project.title;

        const description = document.createElement('p');
        description.className = 'card-text';
        description.textContent = project.description;

        const projectMeta = document.createElement('div');
        projectMeta.className = 'project-card-meta';

        const role = document.createElement('span');
        role.className = 'project-role-badge';
        role.textContent = project.role;

        const context = document.createElement('span');
        context.className = 'project-context';
        context.textContent = project.context;

        projectMeta.append(role, context);

        const tags = document.createElement('div');
        tags.className = 'project-tags';
        tags.setAttribute('aria-label', 'Languages and tools');
        project.tags.forEach(tag => {
            const badge = document.createElement('span');
            badge.className = 'tag project-tech-tag';
            badge.textContent = tag;
            tags.appendChild(badge);
        });

        const codeLink = document.createElement('a');
        codeLink.className = 'project-link project-repo-link';
        codeLink.href = project.repository;
        codeLink.target = '_blank';
        codeLink.rel = 'noopener noreferrer';
        codeLink.setAttribute('aria-label', `Open ${project.title} GitHub repository in a new tab`);
        codeLink.innerHTML = '<i class="fab fa-github" aria-hidden="true"></i>';

        const backFooter = document.createElement('div');
        backFooter.className = 'project-card-back-footer';
        backFooter.append(tags, codeLink);

        backHeader.append(projectNumber);
        back.append(backHeader, title, description, projectMeta, backFooter);
        cardInner.append(front, back);
        card.appendChild(cardInner);

        const setFlipped = (isFlipped, moveFocus = false) => {
            card.classList.toggle('is-flipped', isFlipped);
            front.setAttribute('aria-hidden', String(isFlipped));
            back.setAttribute('aria-hidden', String(!isFlipped));
            front.inert = isFlipped;
            back.inert = !isFlipped;

            if (moveFocus) {
                (isFlipped ? back : front).focus({ preventScroll: true });
            }
        };

        const toggleFromFace = (face, isFlipped) => {
            face.addEventListener('click', event => {
                if (event.target.closest('button, a')) return;
                setFlipped(isFlipped, true);
            });
            face.addEventListener('keydown', event => {
                if (event.target !== face || (event.key !== 'Enter' && event.key !== ' ')) return;
                event.preventDefault();
                setFlipped(isFlipped, true);
            });
        };

        toggleFromFace(front, true);
        toggleFromFace(back, false);
        container.appendChild(card);
    });
}

function setupSmoothScroll() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

    const lenis = new Lenis({
        lerp: 0.1,
        duration: 1.2,
        smoothWheel: true,
        syncTouch: false,
        touchMultiplier: 1.1
    });

    const raf = time => {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
    };

    window.requestAnimationFrame(raf);
    return lenis;
}

function setupProjectsHorizontalScroll(lenis) {
    const section = document.getElementById('projects');
    const pinSpace = document.getElementById('projects-pin-space');
    const stage = section?.querySelector('.projects-sticky-stage');
    const viewport = section?.querySelector('.projects-track-viewport');
    const track = document.getElementById('featured-projects-container');
    const progress = section?.querySelector('.projects-scroll-progress span');
    const progressBar = section?.querySelector('.projects-scroll-progress');
    const currentProject = section?.querySelector('.projects-current');
    const totalProjects = section?.querySelector('.projects-total');

    if (!section || !pinSpace || !stage || !viewport || !track || !progress || !progressBar || !currentProject || !totalProjects) return;

    const navbar = document.querySelector('.navbar');
    let maxTranslate = 0;
    let startScroll = 0;
    const projectCount = track.children.length;
    totalProjects.textContent = String(projectCount).padStart(2, '0');
    progressBar.setAttribute('aria-valuemax', String(projectCount));

    const updateScrollPosition = () => {
        const scrollDistance = Math.max(0, maxTranslate);
        const scrollProgress = scrollDistance === 0
            ? 0
            : Math.max(0, Math.min(1, (window.scrollY - startScroll) / scrollDistance));

        track.style.transform = `translate3d(${-scrollDistance * scrollProgress}px, 0, 0)`;
        progress.style.transform = `scaleX(${scrollProgress})`;
        const activeProject = Math.min(projectCount, Math.floor(scrollProgress * projectCount) + 1);
        currentProject.textContent = String(activeProject).padStart(2, '0');
        progressBar.setAttribute('aria-valuenow', String(activeProject));
    };

    const measureProjectsTrack = () => {
        const stickyTop = (navbar?.getBoundingClientRect().height || 0) + 8;
        section.style.setProperty('--projects-sticky-top', `${stickyTop}px`);
        stage.style.height = `${Math.max(1, window.innerHeight - stickyTop)}px`;

        section.classList.add('projects-horizontal-active');
        maxTranslate = Math.max(0, track.scrollWidth - viewport.clientWidth);
        pinSpace.style.height = `${stage.offsetHeight + maxTranslate}px`;
        startScroll = pinSpace.getBoundingClientRect().top + window.scrollY - stickyTop;
        section.classList.toggle('projects-horizontal-active', maxTranslate > 0);
        updateScrollPosition();
    };

    if (lenis) {
        lenis.on('scroll', updateScrollPosition);
    } else {
        window.addEventListener('scroll', updateScrollPosition, { passive: true });
    }
    window.addEventListener('resize', measureProjectsTrack);
    measureProjectsTrack();
    window.addEventListener('load', measureProjectsTrack, { once: true });
}

function initializeThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    const icon = themeToggle.querySelector('i');
    const label = themeToggle.querySelector('span');
    const applyTheme = theme => {
        const isDark = theme === 'dark';
        document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
        themeToggle.setAttribute('aria-pressed', String(isDark));
        themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
        icon.className = `fas ${isDark ? 'fa-sun' : 'fa-moon'}`;
        label.textContent = isDark ? 'Light' : 'Dark';
    };

    applyTheme(document.documentElement.dataset.theme);
    themeToggle.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);

        try {
            localStorage.setItem('portfolio-theme', nextTheme);
        } catch (error) {
            console.warn('The theme preference could not be saved.', error);
        }
    });
}

function setupPillNavigation() {
    const nav = document.querySelector('.portfolio-navbar .navbar-nav');
    const pill = nav?.querySelector('.nav-pill-indicator');
    const links = Array.from(nav?.querySelectorAll('.nav-link') || []);
    if (!nav || !pill || links.length === 0) return () => {};

    const mobileQuery = window.matchMedia('(max-width: 991.98px)');
    let activeLink = nav.querySelector('.nav-link.active') || links[0];
    let pointerLink = null;
    let highlightedLink = null;

    const movePill = link => {
        if (mobileQuery.matches || !link) {
            if (mobileQuery.matches) pointerLink = null;
            highlightedLink = null;
            pill.classList.remove('is-visible');
            pill.classList.remove('is-filled');
            return;
        }

        const item = link.closest('.nav-item');
        if (!item) return;

        const shouldRise = highlightedLink !== link;
        highlightedLink = link;
        pill.style.width = `${item.offsetWidth}px`;
        pill.style.height = `${item.offsetHeight}px`;
        pill.style.transform = `translate3d(${item.offsetLeft}px, -50%, 0)`;
        pill.classList.add('is-visible');

        if (shouldRise) {
            pill.classList.remove('is-filled');
            requestAnimationFrame(() => pill.classList.add('is-filled'));
        }
    };

    links.forEach(link => {
        link.addEventListener('pointerenter', () => {
            if (mobileQuery.matches) return;
            pointerLink = link;
            movePill(link);
        });
        link.addEventListener('focus', () => movePill(link));
    });

    nav.addEventListener('pointerleave', () => {
        pointerLink = null;
        movePill(activeLink);
    });
    nav.addEventListener('focusout', event => {
        if (!nav.contains(event.relatedTarget)) movePill(activeLink);
    });

    window.addEventListener('resize', () => movePill(pointerLink || activeLink));
    movePill(activeLink);

    return link => {
        if (link) activeLink = link;
        movePill(pointerLink || activeLink);
    };
}

function setupAnimatedContent() {
    const selector = [
        '.hero-eyebrow',
        '.typewriter-container',
        '.hero-subtitle',
        '.hero-buttons',
        '.social-hero',
        '.section-heading',
        '.about-overview-card',
        '.projects-showcase-heading',
        '.project-card',
        '.github-profile-cta',
        '.skill-group',
        '.contact-info',
        '.contact-form'
    ].join(', ');
    const elements = document.querySelectorAll(selector);

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.14,
        rootMargin: '0px 0px -6% 0px'
    });

    elements.forEach(element => {
        const siblingIndex = Array.from(element.parentElement.children).indexOf(element);
        element.style.setProperty('--content-delay', `${Math.min(siblingIndex, 4) * 70}ms`);
        element.classList.add('animated-content');
        observer.observe(element);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initializeThemeToggle();
    const smoothScroll = setupSmoothScroll();
    renderFeaturedProjects();
    setupProjectsHorizontalScroll(smoothScroll);
    const updatePillNavigation = setupPillNavigation();
    setupAnimatedContent();

    // Initialize Typed.js
    const typed = new Typed('#typed-text', {
        strings: [
            'Frontend Developer',
            'UI/UX Enthusiast',
            'AI-Assisted Developer',
            'Critical Thinking',
            'Problem Solver'
        ],
        typeSpeed: 50,
        backSpeed: 30,
        backDelay: 1500,
        startDelay: 500,
        loop: true,
        showCursor: true,
        cursorChar: '|'
    });

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Update active nav link
        updateActiveNavLink();
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                if (smoothScroll) {
                    smoothScroll.scrollTo(targetElement, { offset: -80 });
                } else {
                    const targetPosition = targetElement.offsetTop - 80;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
                
                // Close mobile menu if open
                const navbarCollapse = document.querySelector('.navbar-collapse.show');
                if (navbarCollapse) {
                    navbarCollapse.classList.remove('show');
                    const toggler = document.querySelector('.navbar-toggler[aria-controls="navbarNav"]');
                    toggler?.classList.add('collapsed');
                    toggler?.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });

    // Update active nav link based on scroll position
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.portfolio-navbar .nav-link');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= sectionTop && 
                window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });

        if (!currentSection && window.scrollY < (document.getElementById('about')?.offsetTop || 0)) {
            currentSection = 'home';
        }
        
        let currentLink = null;
        navLinks.forEach(link => {
            const isCurrent = link.getAttribute('href') === `#${currentSection}`;
            link.classList.toggle('active', isCurrent);
            if (isCurrent) {
                link.setAttribute('aria-current', 'page');
                currentLink = link;
            } else {
                link.removeAttribute('aria-current');
            }
        });
        updatePillNavigation(currentLink);
    }

    updateActiveNavLink();

    // Contact form handling
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const status = document.getElementById('contact-form-status');
        const statusIcon = status.querySelector('.contact-form-status-icon');
        const statusTitle = status.querySelector('.contact-form-status-title');
        const statusMessage = status.querySelector('.contact-form-status-message');
        const statusEmail = status.querySelector('.contact-form-status-email');
        const attachmentsInput = document.getElementById('attachments');
        const attachmentList = document.getElementById('attachment-list');
        const attachmentDropZone = document.getElementById('attachment-drop-zone');
        const maxFileCount = 5;
        const maxFileSize = 8 * 1024 * 1024;
        const maxTotalFileSize = 15 * 1024 * 1024;
        const allowedExtensions = /\.(jpe?g|png|gif|webp|pdf|docx)$/i;

        function showContactStatus(type, title, message, showEmail = false) {
            status.className = `contact-form-status is-${type}`;
            statusIcon.className = `contact-form-status-icon fas ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`;
            statusTitle.textContent = title;
            statusMessage.textContent = message;
            statusEmail.hidden = !showEmail;
            status.hidden = false;
        }

        status.querySelector('.contact-form-status-dismiss').addEventListener('click', function() {
            status.hidden = true;
        });

        attachmentsInput.addEventListener('change', function() {
            const files = Array.from(attachmentsInput.files);
            const totalSize = files.reduce((total, file) => total + file.size, 0);

            if (files.length > maxFileCount) {
                attachmentsInput.setCustomValidity('Choose no more than 5 files.');
            } else if (files.some(file => !allowedExtensions.test(file.name))) {
                attachmentsInput.setCustomValidity('Only image, PDF, and DOCX files are supported.');
            } else if (files.some(file => file.size > maxFileSize)) {
                attachmentsInput.setCustomValidity('Each file must be 8 MB or smaller.');
            } else if (totalSize > maxTotalFileSize) {
                attachmentsInput.setCustomValidity('Attachments must total 15 MB or less.');
            } else {
                attachmentsInput.setCustomValidity('');
            }

            attachmentList.textContent = files.length
                ? `${files.length} file${files.length === 1 ? '' : 's'} selected: ${files.map(file => file.name).join(', ')}`
                : 'No files selected.';
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            attachmentDropZone.addEventListener(eventName, function(event) {
                event.preventDefault();
                attachmentDropZone.classList.add('is-dragging');
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            attachmentDropZone.addEventListener(eventName, function(event) {
                event.preventDefault();
                attachmentDropZone.classList.remove('is-dragging');
            });
        });

        attachmentDropZone.addEventListener('drop', function(event) {
            if (!event.dataTransfer?.files.length) return;
            attachmentsInput.files = event.dataTransfer.files;
            attachmentsInput.dispatchEvent(new Event('change', { bubbles: true }));
        });

        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (!contactForm.reportValidity()) return;

            status.hidden = true;
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2" aria-hidden="true"></i>Sending...';

            try {
                const response = await fetch('/api/contact.php', {
                    method: 'POST',
                    body: new FormData(contactForm)
                });
                const responseBody = await response.text();
                let result;
                try {
                    result = JSON.parse(responseBody);
                } catch {
                    const contentType = response.headers.get('content-type');
                    console.error('Contact endpoint returned a non-JSON response:', response.status, contentType);
                    if (response.status === 502 || /ECONNREFUSED|http proxy error|proxy error/i.test(responseBody)) {
                        showContactStatus(
                            'error',
                            'The PHP mail server is not running',
                            'The website could not connect to PHP at 127.0.0.1:8000, so your message was not sent. Stop the current dev server, run "npm run dev" to start both PHP and Vite, then try again.',
                            true
                        );
                        return;
                    }
                    showContactStatus(
                        'error',
                        'The contact service returned an unexpected response',
                        `The server returned HTTP ${response.status} instead of a valid response. Your message was not sent. Check the PHP server terminal, then try again.`,
                        true
                    );
                    return;
                }

                if (!response.ok) {
                    const isServerError = response.status >= 500;
                    const isMailDeliveryError = response.status === 502;
                    const isRateLimited = response.status === 429;
                    const retryAfterMinutes = Math.ceil(Number(response.headers.get('Retry-After')) / 60);
                    const retryMessage = Number.isFinite(retryAfterMinutes) && retryAfterMinutes > 0
                        ? ` Please try again in about ${retryAfterMinutes} minute${retryAfterMinutes === 1 ? '' : 's'}.`
                        : ' Please wait before trying again.';
                    showContactStatus(
                        'error',
                        isRateLimited
                            ? 'Please wait before trying again'
                            : isMailDeliveryError
                            ? 'The email could not be handed to Gmail'
                            : isServerError
                                ? 'Your message wasn’t sent'
                                : 'Please check your details',
                        isMailDeliveryError
                            ? 'The PHP server is running but Gmail SMTP rejected or could not accept the message. Check the PHP server terminal for the SMTP diagnostic, then verify the App Password and attachments. A valid-looking sender address only confirms its format.'
                            : isRateLimited
                            ? `${result.message || 'The contact form is temporarily rate-limited.'}${retryMessage}`
                            : isServerError
                            ? result.message || 'The contact service is temporarily unavailable. Please try again in a little while or email me directly.'
                            : result.message || 'Check the form details and try again.',
                        isServerError
                    );
                    return;
                }

                showContactStatus('success', 'Message sent', result.message);
                contactForm.reset();
                attachmentList.textContent = 'No files selected.';
            } catch (error) {
                console.error('Contact form submission failed:', error);
                showContactStatus(
                    'error',
                    'Could not reach the contact service',
                    error instanceof TypeError
                        ? 'Check that the PHP server is running, then try again.'
                        : 'A network error interrupted the request. Your form details are still here; please try again.',
                    true
                );
            } finally {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Send Message';
            }
        });
    }

    // Back to top button functionality
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 500) {
                backToTop.style.opacity = '1';
                backToTop.style.visibility = 'visible';
            } else {
                backToTop.style.opacity = '0';
                backToTop.style.visibility = 'hidden';
            }
        });
    }

    // Initialize tooltips
    $(function () {
        $('[data-toggle="tooltip"]').tooltip();
    });

    // Parallax effect for hero section
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero-section');
        if (hero) {
            const rate = scrolled * -0.5;
            hero.style.backgroundPosition = `center ${rate}px`;
        }
    });

    // Current year in footer
    const yearSpan = document.querySelector('#current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
