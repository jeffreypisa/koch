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
    };
    const enter = (elements, distance = 12) => [...elements].forEach((element, index) => {
        animate(element, [
            { opacity: .65, transform: `translateY(${distance}px)` },
            { opacity: 1, transform: 'translateY(0)' },
        ], { delay: Math.min(index * 45, 180), fill: 'backwards' });
    });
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
            if (element.contains(event.target)) animation.cancel();
        });
    });
    const menu = document.querySelector('[data-koch-menu]');
    if (menu) {
        menu.addEventListener('takeover:opened', () => {
            cancelWithin(menu);
            enter(menu.querySelectorAll('.koch-menu-primary a, .koch-menu-area, .koch-menu-preview, .koch-menu-credit'), 10);
        });
        menu.addEventListener('koch:area-changed', () => {
            menu.querySelectorAll('[data-koch-panel]').forEach(cancelWithin);
            const panel = menu.querySelector('[data-koch-panel]:not([hidden])');
            if (panel) enter(panel.querySelectorAll('a'), 8);
            else animate(menu.querySelector('[data-koch-menu-preview]'), [{ opacity: .6 }, { opacity: 1 }]);
        });
        menu.addEventListener('takeover:closed', () => cancelWithin(menu));
    }
    document.querySelectorAll('[data-area-tabs]').forEach(group => {
        let previousColor;
        group.addEventListener('show.bs.tab', () => {
            const previous = group.querySelector('.tab-pane.active .koch-area-feature-copy');
            previousColor = previous ? getComputedStyle(previous).backgroundColor : null;
            cancelWithin(group);
        });
        group.addEventListener('shown.bs.tab', () => {
            const panel = group.querySelector('.tab-pane.active');
            if (!panel) return;
            const copy = panel.querySelector('.koch-area-feature-copy');
            const color = getComputedStyle(copy).backgroundColor;
            if (previousColor) animate(copy, [{ backgroundColor: previousColor }, { backgroundColor: color }], { duration: 440 });
            animate(panel.querySelector('.koch-area-feature-image img'), [{ opacity: .65 }, { opacity: 1 }], { duration: 560 });
            enter(panel.querySelectorAll('.koch-area-feature-copy > div, .koch-area-feature-copy li'), 10);
        });
    });
    // Fade the complete content groups of each strip; never the decorative/background layers.
    const sectionSelector = '.section:not(.section-koch_uitgelicht):not(.section-koch_banner):not(.section-koch_formulier) > .container > :not(.koch-quote-shape), .koch-banner-copy > *, .koch-form-copy > *, .tab-pane.active .koch-area-feature-copy > *';
    const entranceSelector = '.koch-hero-copy > *, .koch-footer .row > div';
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting);
        visible.forEach(entry => {
            observer.unobserve(entry.target);
            if (entry.target.hasAttribute('data-koch-section-fade')) {
                animate(entry.target, [{ opacity: .2 }, { opacity: 1 }], { duration: 640 });
            } else enter([entry.target]);
        });
    }, { threshold: 0, rootMargin: '0px 0px -64px 0px' }) : null;
    const observe = (element, section = false) => {
        if (seen.has(element)) return;
        seen.add(element);
        if (section) element.setAttribute('data-koch-section-fade', '');
        observer?.observe(element);
    };
    document.querySelectorAll(sectionSelector).forEach(element => observe(element, true));
    document.querySelectorAll(entranceSelector).forEach(element => observe(element));
    // Existing cards are covered by their strip's content fade; only new AJAX cards enter separately.
    document.querySelectorAll('.card').forEach(element => seen.add(element));
    document.addEventListener('blanco:results-updated', event => {
        (event.detail?.root || document).querySelectorAll('.card').forEach(element => observe(element, true));
    });
}
