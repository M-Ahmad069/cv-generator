// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Initialize Typed.js for the Hero Heading
    if (document.getElementById('typed-heading')) {
        new Typed('#typed-heading', {
            strings: [
                'in minutes.', 
                'with ease.', 
                'that stands out.',
                'for dream jobs.'
            ],
            typeSpeed: 60,
            backSpeed: 40,
            backDelay: 2000,
            loop: true,
            cursorChar: '|',
            autoInsertCss: true
        });
    }

    // 2. Initialize AOS (Animate on Scroll)
    AOS.init({
        duration: 800,
        easing: 'ease-out-cubic',
        once: true,
        offset: 50,
        disable: window.innerWidth < 768 // Disable on small screens for better performance
    });

    // 3. Custom Premium Smooth Scrolling
    const navbarHeight = document.querySelector('.navbar').offsetHeight;
    const sections = document.querySelectorAll('section[id], footer[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    function customSmoothScroll(target, duration) {
        const targetElement = document.querySelector(target);
        if (!targetElement && target !== '#') return;
        
        const startPosition = window.pageYOffset;
        const targetPosition = target === '#' ? 0 : targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
        const distance = targetPosition - startPosition;
        let startTime = null;

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const run = ease(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) requestAnimationFrame(animation);
        }

        // Quadratic Easing Out function for premium feel
        function ease(t, b, c, d) {
            t /= d;
            return -c * t * (t - 2) + b;
        }

        requestAnimationFrame(animation);
    }

    navLinks.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            
            // Set duration for "less speed" (e.g., 1200ms instead of browser's ~300ms)
            customSmoothScroll(targetId === '#' ? '#' : targetId, 1200);

            // Update URL gently
            if (targetId !== '#') history.pushState(null, null, targetId);
        });
    });

    // 3. Ultra-Reliable ScrollSpy & Navbar Logic
    const navbar = document.getElementById('navbar');
    
    function updateScrollSpy() {
        const scrollPos = window.scrollY || document.documentElement.scrollTop;
        const navHeight = navbar.offsetHeight;
        const scrollSections = document.querySelectorAll('section[id], footer[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        // Sticky Navbar Toggle
        if (scrollPos > 30) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        let currentId = "home"; // Default to home

        // Iterate through sections to find the one currently in view
        scrollSections.forEach(sec => {
            const sectionTop = sec.offsetTop - navHeight - 180; // Buffer for threshold
            const sectionId = sec.getAttribute('id');
            if (scrollPos >= sectionTop) {
                currentId = sectionId;
            }
        });

        // Forced support highlight at the bottom of the document
        if ((window.innerHeight + scrollPos) >= document.documentElement.scrollHeight - 60) {
            currentId = "support";
        }

        // Apply active class to the matching link ONLY
        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (!href) return;
            
            // Extract the section name from the href
            const cleanTarget = href.split('#').pop();
            
            // Match currentId to cleanTarget, or handle empty home links
            if (cleanTarget === currentId || (currentId === "home" && (href === "#" || href === ""))) {
                link.classList.add('active');
            }
        });
    }

    // Attach listeners and run initial check
    window.addEventListener('scroll', updateScrollSpy, { passive: true });
    window.addEventListener('load', updateScrollSpy);
    updateScrollSpy(); // Immediate execution to fix current state
});
