// Paint-only enhancement: the accessible value and the no-JS output stay final.
export function kochCounters() {
    const elements = [...document.querySelectorAll('[data-koch-count]')];
    if (!elements.length || !('IntersectionObserver' in window)) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const running = new Map();
    const finish = element => {
        const state = running.get(element);
        if (!state) return;
        cancelAnimationFrame(state.frame);
        element.textContent = state.final;
        running.delete(element);
    };
    const finishAll = () => [...running.keys()].forEach(finish);
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting || entry.intersectionRatio < .35) return;
            const element = entry.target;
            observer.unobserve(element);
            if (preference.matches || document.hidden) return;
            const final = element.textContent;
            const parts = final.trim().match(/^([^\d+-]*)([+-]?\d[\d.,]*)([^\d]*)$/);
            if (!parts || !/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(parts[2])) return;
            const value = Number(parts[2].replaceAll('.', '').replace(',', '.'));
            const decimals = parts[2].split(',')[1]?.length || 0;
            if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER || decimals > 6) return;
            const format = new Intl.NumberFormat('nl-NL', {
                minimumFractionDigits: decimals, maximumFractionDigits: decimals,
                useGrouping: parts[2].includes('.'),
            });
            const state = { final, frame: 0, start: null };
            running.set(element, state);
            const tick = time => {
                if (state.start === null) state.start = time;
                const progress = Math.min(1, (time - state.start) / 1400);
                if (progress === 1) { finish(element); return; }
                const eased = 1 - Math.pow(1 - progress, 3);
                const factor = 10 ** decimals;
                const current = Math.trunc(value * eased * factor) / factor;
                element.textContent = parts[1] + format.format(current) + parts[3];
                state.frame = requestAnimationFrame(tick);
            };
            state.frame = requestAnimationFrame(tick);
        });
    }, { threshold: [0, .35], rootMargin: '0px 0px -24px 0px' });
    elements.forEach(element => observer.observe(element));
    preference.addEventListener('change', () => { if (preference.matches) finishAll(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) finishAll(); });
    window.addEventListener('pagehide', finishAll);
}
