export function kochHistory() {
    document.querySelectorAll('[data-koch-history]').forEach(root => {
        const container = root.querySelector('.js-swiper');
        const slider = container?.swiper;
        if (!slider || root.dataset.historyReady) return;
        root.dataset.historyReady = 'true';
        const timeline = root.querySelector('.koch-history-timeline');
        const buttons = [...timeline.querySelectorAll('[data-history-index]')];
        const mobile = matchMedia('(max-width:767.98px)');
        const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
        container.id ||= container.dataset.swiperId;
        const sync = () => {
            const active = buttons[slider.activeIndex];
            buttons.forEach(button => {
                button.setAttribute('aria-current', String(button === active));
                button.setAttribute('aria-controls', container.id);
            });
            if (active && mobile.matches) {
                const left = active.offsetLeft - (timeline.clientWidth - active.offsetWidth) / 2;
                timeline.scrollTo({ left, behavior: 'instant' });
            }
        };
        const choose = index => slider.slideTo(index, reducedMotion.matches ? 0 : 500);
        buttons.forEach((button, index) => {
            button.addEventListener('click', () => choose(index));
            button.addEventListener('keydown', event => {
                const next = event.key === 'ArrowRight' ? Math.min(buttons.length - 1, index + 1) : event.key === 'ArrowLeft' ? Math.max(0, index - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
                if (next === null) return;
                event.preventDefault(); buttons[next].focus(); choose(next);
            });
        });
        slider.on('slideChange', sync);
        slider.on('resize', sync);
        timeline.hidden = false;
        sync();
    });
}
