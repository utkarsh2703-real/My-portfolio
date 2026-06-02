(function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealBlocks = document.querySelectorAll('.reveal-block');

    function revealNow() {
        revealBlocks.forEach((block) => block.classList.add('is-visible'));
    }

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealNow();
    } else {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '0px 0px -12% 0px',
            threshold: 0.16
        });

        revealBlocks.forEach((block) => observer.observe(block));
    }

    const commandText = document.querySelector('.command-text');
    const commands = [
        'building voxis...',
        'modeling cashflow risk...',
        'testing product ideas...',
        'learning security systems...',
        'shipping the next prototype...'
    ];

    if (commandText && !reduceMotion) {
        let commandIndex = 0;
        let charIndex = 0;
        let deleting = false;

        function typeLoop() {
            const current = commands[commandIndex];
            commandText.textContent = current.slice(0, charIndex);

            if (!deleting && charIndex < current.length) {
                charIndex += 1;
                window.setTimeout(typeLoop, 42);
                return;
            }

            if (!deleting) {
                deleting = true;
                window.setTimeout(typeLoop, 1200);
                return;
            }

            if (charIndex > 0) {
                charIndex -= 1;
                window.setTimeout(typeLoop, 22);
                return;
            }

            deleting = false;
            commandIndex = (commandIndex + 1) % commands.length;
            window.setTimeout(typeLoop, 260);
        }

        typeLoop();
    }

    function animateMetric(element, target, suffix, decimals) {
        if (!element) return;
        if (reduceMotion) {
            element.textContent = `${target.toFixed(decimals)}${suffix}`;
            return;
        }

        const start = performance.now();
        const duration = 950;

        function frame(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = target * eased;
            element.textContent = `${value.toFixed(decimals)}${suffix}`;
            if (progress < 1) requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    }

    function activateDashboard() {
        const consoleEl = document.querySelector('.product-console');
        if (!consoleEl || consoleEl.classList.contains('is-live')) return;

        consoleEl.classList.add('is-live');
        animateMetric(document.querySelector('.metric-runway'), 14.2, ' mo', 1);
        animateMetric(document.querySelector('.metric-invoices'), 8, ' due', 0);

        const risk = document.querySelector('.risk-pill');
        if (risk) {
            window.setTimeout(() => {
                risk.textContent = 'Low';
                risk.classList.add('is-low');
            }, reduceMotion ? 0 : 620);
        }
    }

    const productConsole = document.querySelector('.product-console');
    if (productConsole && 'IntersectionObserver' in window && !reduceMotion) {
        const dashboardObserver = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                activateDashboard();
                dashboardObserver.disconnect();
            }
        }, { threshold: 0.22 });
        dashboardObserver.observe(productConsole);
    } else {
        activateDashboard();
    }

    if (!reduceMotion) {
        document.querySelectorAll('.project-card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;
                const tiltY = (x - 0.5) * 8;
                const tiltX = (0.5 - y) * 8;

                card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
                card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
                card.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
                card.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
            });

            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--tilt-x', '0deg');
                card.style.setProperty('--tilt-y', '0deg');
                card.style.setProperty('--spot-x', '50%');
                card.style.setProperty('--spot-y', '50%');
            });
        });
    }

    const selectedWork = document.querySelector('.selected-work');
    const workItems = Array.from(document.querySelectorAll('.selected-work .work-item'));

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function updateSelectedWorkMotion() {
        if (!selectedWork || !workItems.length) return;
        const rect = selectedWork.getBoundingClientRect();
        const viewport = window.innerHeight || document.documentElement.clientHeight;
        const progress = clamp((viewport * 0.78 - rect.top) / Math.max(1, rect.height * 0.92), 0, 1);

        selectedWork.style.setProperty('--work-progress', progress.toFixed(3));
        selectedWork.style.setProperty('--work-glow-y', `${Math.round(progress * 100)}%`);

        workItems.forEach((item, index) => {
            const itemProgress = clamp((progress * workItems.length) - index, 0, 1);
            item.classList.toggle('is-active', itemProgress > 0.36);
            item.style.setProperty('--row-lift', `${(1 - itemProgress) * 12}px`);
        });
    }

    if (selectedWork && workItems.length) {
        if (reduceMotion) {
            selectedWork.style.setProperty('--work-progress', '1');
            workItems.forEach((item) => item.classList.add('is-active'));
        } else {
            let ticking = false;
            const requestUpdate = () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => {
                    updateSelectedWorkMotion();
                    ticking = false;
                });
            };

            updateSelectedWorkMotion();
            window.addEventListener('scroll', requestUpdate, { passive: true });
            window.addEventListener('resize', requestUpdate);
        }
    }
})();
