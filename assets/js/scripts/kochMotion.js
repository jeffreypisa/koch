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
    const selector = '.koch-hero-copy > *, .section-intro, .koch-circle-copy, .koch-quote-text, .koch-location, .koch-area-card, .koch-banner-copy > *, .koch-form-copy > h2, .koch-form-copy > p, .koch-portrait, .section .rich-text, .section .card, .koch-footer .row > div';
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting);
        visible.forEach(entry => observer.unobserve(entry.target));
        enter(visible.map(entry => entry.target));
    }, { threshold: .08 }) : null;
    const observe = (scope = document) => {
        scope.querySelectorAll(selector).forEach(element => {
            if (seen.has(element)) return;
            seen.add(element);
            observer?.observe(element);
        });
    };
    observe();
    document.addEventListener('blanco:results-updated', event => observe(event.detail?.root || document));
}
