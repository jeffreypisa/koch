// Optional, paint-only enhancement: content is visible before, during and without motion.
export function kochMotion() {
    if (!document.body.classList.contains('koch') || !Element.prototype.animate) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const running = new Map();
    const seen = new WeakSet();
    const easing = 'cubic-bezier(.22,1,.36,1)';
    const animate = (element, frames, options = {}) => {
        if (!element || preference.matches || document.hidden || !element.getClientRects().length) return;
        running.get(element)?.cancel();
        const animation = element.animate(frames, { duration: 480, easing, ...options });
        running.set(element, animation);
        const clear = () => { if (running.get(element) === animation) running.delete(element); };
        animation.addEventListener('finish', clear, { once: true });
        animation.addEventListener('cancel', clear, { once: true });
        return animation;
    };
    const enter = (elements, distance = 12) => [...elements].forEach((element, index) => {
        animate(element, [
            { opacity: .65, transform: `translateY(${distance}px)` },
            { opacity: 1, transform: 'translateY(0)' },
        ], { delay: Math.min(index * 45, 180), fill: 'backwards' });
    });
    const rise = (element, delay, distance = 30) => animate(element, [
        { opacity: .08, transform: `translateY(${distance}px)` },
        { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 760, delay, fill: 'backwards' });
    const cancelWithin = root => {
        running.forEach((animation, element) => {
            if (root.contains(element)) { animation.cancel(); running.delete(element); }
        });
    };
    preference.addEventListener('change', () => {
        if (preference.matches) running.forEach(animation => animation.cancel());
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) running.forEach(animation => animation.cancel());
    });
    // Focusing an element always takes precedence over an entrance animation.
    document.addEventListener('focusin', event => {
        running.forEach((animation, element) => {
            if (element.contains(event.target) || event.target.contains(element)) animation.cancel();
        });
    });
    const menu = document.querySelector('[data-koch-menu]');
    if (menu) {
        const tablet = matchMedia('(min-width:768px) and (max-width:991.98px)');
        const isOpen = () => menu.getAttribute('aria-hidden') === 'false';
        const fade = (element, delay) => {
            if (element.closest(':focus-visible') || element.querySelector(':focus-visible')) return;
            animate(element, [{ opacity: .28 }, { opacity: 1 }], { duration: 260, delay, fill: 'backwards' });
        };
        const fadeRows = rows => rows.forEach((row, index) => fade(row, Math.min(index * 45, 180)));
        const fadePanel = () => {
            const panel = menu.querySelector('[data-koch-panel]:not([hidden]), [data-koch-about-panel]:not([hidden])');
            panel?.querySelectorAll('a').forEach((row, index) => {
                if (!row.matches(':focus-visible')) {
                    animate(row, [{ opacity: .08 }, { opacity: 1 }], { duration: 760, delay: index * 95, fill: 'backwards' });
                }
            });
        };
        const fadeAreas = () => {
            menu.querySelectorAll('.koch-menu-area').forEach((area, index) => {
                area.querySelectorAll(':scope > span').forEach(part => fade(part, 35 + index * 55));
            });
        };
        menu.addEventListener('koch:mobile-menu-changed', event => {
            cancelWithin(menu);
            if (!isOpen()) return;
            const { view } = event.detail;
            if (view === 'primary') fadeRows(menu.querySelectorAll('.koch-menu-primary a'));
            if (view === 'areas') fadeAreas();
            if (view === 'about' || view === 'subjects') fadePanel();
        });
        menu.addEventListener('koch:section-changed', () => {
            const areas = menu.querySelector('.koch-menu-areas');
            const about = menu.querySelector('[data-koch-about-panel]');
            cancelWithin(areas);
            if (about) cancelWithin(about);
            if (!isOpen()) return;
            if (!areas.hidden) fadeAreas();
            if (about && !about.hidden) fadePanel();
        });
        menu.addEventListener('takeover:opened', () => {
            cancelWithin(menu);
            fadeRows(menu.querySelectorAll('.koch-menu-primary a'));
            fadeAreas();
            fadePanel();
        });
        menu.addEventListener('koch:area-changed', event => {
            menu.querySelectorAll('[data-koch-panel]').forEach(cancelWithin);
            if (!isOpen()) return;
            if (tablet.matches && event.detail.slug && !event.detail.previousSlug) fadeAreas();
            const panel = menu.querySelector('[data-koch-panel]:not([hidden])');
            if (panel) fadePanel();
            else animate(menu.querySelector('[data-koch-menu-preview]'), [{ opacity: .6 }, { opacity: 1 }]);
        });
        menu.addEventListener('takeover:closed', () => cancelWithin(menu));
    }
    document.querySelectorAll('[data-area-tabs]').forEach(group => {
        group.addEventListener('koch:mobile-area-changed', () => {
            const mobile = group.querySelector('[data-area-mobile]');
            cancelWithin(mobile);
            const panel = mobile.querySelector('[data-area-mobile-panel]:not([hidden])');
            enter(panel ? panel.querySelectorAll('li, [data-area-mobile-back]') : mobile.querySelectorAll('[data-area-mobile-open]'), 18);
        });
        let previousColor;
        group.addEventListener('show.bs.tab', () => {
            const previous = group.querySelector('.tab-pane.active .koch-area-feature-copy');
            previousColor = previous ? getComputedStyle(previous).backgroundColor : null;
            cancelWithin(group);
            // A tab switch owns its choreography; pending strip fades must not animate its parents.
            group.querySelectorAll('[data-koch-section-fade]').forEach(element => sectionObserver?.unobserve(element));
        });
        group.addEventListener('shown.bs.tab', () => {
            const panel = group.querySelector('.tab-pane.active');
            if (!panel) return;
            const copy = panel.querySelector('.koch-area-feature-copy');
            const color = getComputedStyle(copy).backgroundColor;
            if (previousColor) animate(copy, [{ backgroundColor: previousColor }, { backgroundColor: color }], { duration: 620 });
            animate(panel.querySelector('.koch-area-feature-image img'), [
                { opacity: .35, transform: 'scale(1.045)' },
                { opacity: 1, transform: 'scale(1)' },
            ], { duration: 1100 });
            // Build the introduction piece by piece, followed by the individual subject links.
            panel.querySelectorAll('.koch-area-feature-copy > div > *').forEach((element, index) => {
                rise(element, index * 90);
            });
            panel.querySelectorAll('.koch-area-feature-copy li').forEach((element, index) => {
                rise(element, 200 + index * 95, 36);
            });
        });
    });
    const enterReviewQuote = quotes => {
        cancelWithin(quotes);
        animate(quotes.querySelector('.active blockquote'), [
            { opacity: .35, transform: 'translateY(14px)', filter: 'blur(3px)' },
            { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
        ], { duration: 560 });
    };
    // Keep the surfaces and line work of composed strips outside their animated content.
    const cardSelector = '[data-tease], .card, .koch-history-card';
    const sectionSelector = [
        '.section:not(.section-koch_uitgelicht, .section-koch_banner, .section-koch_formulier, .section-koch_cta, .section-koch_tekst_foto, .section-koch_portret, .section-koch_locaties, .section-koch_geschiedenis) > .container > :not(.koch-quote-shape, .koch-review, .koch-faq)',
        '.koch-banner-copy > *, .koch-form-content, .koch-cta-copy > *, .koch-text-photo-copy > *',
        '.section-koch_portret > .container > .row > :not(.koch-portrait), .koch-portrait > img',
        '.section-koch_locaties .section-intro',
        '.koch-history > .section-intro',
        '.section-accordion .koch-faq > .text-center, .section-accordion .koch-faq-item',
        '.tab-pane.active .koch-area-feature-copy > *',
    ].join(', ');
    const animateStrip = content => {
        // Keep control hit areas and stretched-link containing blocks in place.
        const fixedControls = 'form, [data-load-more], [data-filter-pagination], .stretched-link';
        const fixed = content.matches(fixedControls) || content.querySelector(fixedControls);
        return animate(content, [
            { opacity: .06, ...(fixed ? {} : { transform: 'translateY(44px)' }) },
            { opacity: 1, ...(fixed ? {} : { transform: 'none' }) },
        ], { duration: 1050, easing: 'cubic-bezier(.42,0,.24,1)' });
    };
    const sectionObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            sectionObserver.unobserve(target);
            const animation = running.get(target);
            if (animation?.playState === 'paused') animation.play();
        });
    }) : null;
    const observeStrip = (content, newCard = false) => {
        if (seen.has(content)) return;
        seen.add(content);
        content.setAttribute('data-koch-section-fade', '');
        if (!sectionObserver) return;
        if (content.getBoundingClientRect().top < window.innerHeight) {
            if (newCard) animateStrip(content);
            return;
        }
        // Set the first frame offscreen so content never flashes at full opacity before the reveal.
        const animation = animateStrip(content);
        if (!animation) return;
        animation.pause();
        animation.currentTime = 0;
        sectionObserver.observe(content);
    };
    const entranceSelector = '.koch-hero-copy > :not(.koch-hero-actions), .koch-hero-actions > *';
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting);
        visible.forEach(entry => {
            observer.unobserve(entry.target);
            if (entry.target.matches('.koch-review-quotes')) {
                enterReviewQuote(entry.target);
            } else enter([entry.target]);
        });
    }, { threshold: 0, rootMargin: '0px 0px -64px 0px' }) : null;
    const observe = element => {
        if (seen.has(element)) return;
        seen.add(element);
        observer?.observe(element);
    };
    document.querySelectorAll(sectionSelector).forEach(element => {
        if (!element.matches(cardSelector) && !element.querySelector(cardSelector)) observeStrip(element);
    });
    document.querySelectorAll(cardSelector).forEach(element => observeStrip(element));
    document.querySelectorAll(entranceSelector).forEach(element => observe(element));
    document.querySelectorAll('.koch-review-quotes').forEach(quotes => {
        observe(quotes);
        quotes.closest('.koch-review').addEventListener('shown.bs.tab', () => {
            observer?.unobserve(quotes);
            enterReviewQuote(quotes);
        });
    });
    document.addEventListener('blanco:results-updated', event => {
        (event.detail?.root || document).querySelectorAll(`${cardSelector}, .koch-faq-item`).forEach(element => observeStrip(element, true));
    });
}
