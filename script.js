document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // --- Loading Screen ---
    const loadingScreen = document.getElementById('loading-screen');
    const loadingBar = document.getElementById('loading-bar');
    let progress = 0;
    const interval = setInterval(() => {
        progress += 2;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    document.body.classList.add('loaded');
                    // Manually trigger intersection observer for items already in view
                    setTimeout(() => initScrollAnimations(), 100);
                }, 800);
            }, 500);
        }
        if (loadingBar) loadingBar.style.width = `${progress}%`;
    }, 30);

    // --- Navigation ---
    const nav = document.getElementById('navbar');
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileNavItems = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
    let isMenuOpen = false;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('bg-black/90', 'backdrop-blur-2xl', 'border-b', 'border-white/5', 'shadow-2xl', 'shadow-black/50');
            nav.classList.remove('bg-transparent', 'border-transparent');
        } else {
            nav.classList.add('bg-transparent', 'border-transparent');
            nav.classList.remove('bg-black/90', 'backdrop-blur-2xl', 'border-b', 'border-white/5', 'shadow-2xl', 'shadow-black/50');
        }
    });

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            isMenuOpen = !isMenuOpen;
            if (isMenuOpen) {
                mobileMenu.classList.remove('hidden-menu');
                mobileMenu.classList.add('h-auto', 'opacity-100', 'py-4');
                menuBtn.innerHTML = '<i data-lucide="x"></i>';
            } else {
                mobileMenu.classList.add('hidden-menu');
                mobileMenu.classList.remove('h-auto', 'opacity-100', 'py-4');
                menuBtn.innerHTML = '<i data-lucide="menu"></i>';
            }
            lucide.createIcons();
        });

        mobileNavItems.forEach(item => {
            item.addEventListener('click', () => {
                isMenuOpen = false;
                mobileMenu.classList.add('hidden-menu');
                mobileMenu.classList.remove('h-auto', 'opacity-100', 'py-4');
                menuBtn.innerHTML = '<i data-lucide="menu"></i>';
                lucide.createIcons();
            });
        });
    }

    // --- Parallax Effects ---
    const parallax1 = document.getElementById('parallax-1');
    const parallax2 = document.getElementById('parallax-2');
    const parallaxCard = document.getElementById('parallax-card');

    window.addEventListener('scroll', () => {
        if (window.innerWidth < 1024) return; // Only on desktop
        const y = window.scrollY;

        // y1: [0, 500] -> [0, 150]
        // y2: [0, 500] -> [0, -100]
        if (y < 800) {
            if (parallax1) parallax1.style.transform = `translateY(${y * (150 / 500)}px)`;
            if (parallax2) parallax2.style.transform = `translateY(${y * (-100 / 500)}px)`;
            if (parallaxCard) parallaxCard.style.transform = `translateY(${y * (150 / 500)}px)`;
        }
    });

    // --- Floating Particles ---
    const particlesContainer = document.getElementById('particles-container');
    if (particlesContainer) {
        for (let i = 0; i < 30; i++) {
            const size = Math.random() * 4 + 1;
            const delay = Math.random() * 8;
            const duration = Math.random() * 25 + 15;
            const opacity = Math.random() * 0.5 + 0.1;
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const rx = Math.random() * 80 - 40;

            const p = document.createElement('div');
            p.className = 'absolute rounded-full bg-white particle';
            p.style.width = `${size}px`;
            p.style.height = `${size}px`;
            p.style.left = `${x}%`;
            p.style.top = `${y}%`;
            // CSS custom vars for animation
            p.style.setProperty('--opacity', opacity);
            p.style.setProperty('--rx', `${rx}px`);
            p.style.setProperty('--dur', `${duration}s`);
            p.style.setProperty('--del', `${delay}s`);

            particlesContainer.appendChild(p);
        }
    }

    // --- Scroll Animations (Intersection Observer) ---
    function initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -100px 0px"
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add in-view class to animate
                    entry.target.classList.add('in-view');

                    // Specific logic for progress bars
                    const progressBars = entry.target.querySelectorAll('.progress-bar-fill');
                    if (progressBars.length > 0) {
                        progressBars.forEach(bar => {
                            setTimeout(() => {
                                bar.style.width = bar.getAttribute('data-level') + '%';
                            }, parseInt(bar.getAttribute('data-delay') || 0));
                        });
                    }

                    // Unobserve after animating once
                    if (entry.target.hasAttribute('data-once') !== false) {
                        observer.unobserve(entry.target);
                    }
                }
            });
        }, observerOptions);

        document.querySelectorAll('.animate-on-scroll, .animate-slide-left, .animate-slide-right, .animate-scale').forEach(el => {
            observer.observe(el);
        });
    }

    // --- Contact Form Handling ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalContent = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Sending...</span>
            `;

            try {
                // TODO: Replace with your actual EmailJS Service ID and Template ID
                const SERVICE_ID = 'service_11q99lk';
                const TEMPLATE_ID = 'template_68rjoda';

                // emailjs.sendForm reads the input 'name' attributes automatically
                const res = await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, contactForm);

                if (res.status === 200) {
                    contactForm.reset();
                    alert('Message sent successfully! I will get back to you soon.');
                } else {
                    throw new Error('Failed to send message: ' + res.text);
                }
            } catch (e) {
                console.error('EmailJS Error:', e);
                alert('Failed to send message. Please check your EmailJS configuration or try again later.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalContent;
                lucide.createIcons(); // re-init icons for the button
            }
        });
    }
});
