import { horizontalSwipe } from '../plugins/horizontalSwipe.js';

/** Bootstrap-carousel met expliciete bediening en pauze bij hover, focus en minder beweging. */
export function bars() {
    document.querySelectorAll('[data-bar-slider]').forEach(element => {
        if (element.querySelectorAll('.carousel-item').length < 2) return;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const automatic = element.dataset.autoplay === '1';
        const slider = new window.bootstrap.Carousel(element, {
            interval: Number(element.dataset.interval), ride: false, pause: false, keyboard: false, touch: true, wrap: true
        });
        const pause = element.querySelector('[data-bar-pause]');
        const inner = element.querySelector('.carousel-inner');
        let paused = false;
        let hovered = false;
        let focused = false;
        const sync = () => {
            const playing = automatic && !paused && !hovered && !focused && !motion.matches && !document.hidden;
            if (playing) slider.cycle(); else slider.pause();
            inner.setAttribute('aria-live', playing ? 'off' : 'polite');
            if (pause) {
                pause.hidden = motion.matches || !automatic;
                pause.textContent = paused ? pause.dataset.playLabel : pause.dataset.pauseLabel;
                pause.setAttribute('aria-pressed', paused ? 'true' : 'false');
            }
        };
        const step = direction => {
            paused = true;
            sync();
            slider[direction]();
        };
        horizontalSwipe(inner, () => true, direction => step(direction > 0 ? 'next' : 'prev'));
        for (const [selector, direction] of [['[data-bar-prev]', 'prev'], ['[data-bar-next]', 'next']]) {
            const button = element.querySelector(selector);
            button.hidden = false;
            button.addEventListener('click', () => step(direction));
        }
        pause?.addEventListener('click', () => { paused = !paused; sync(); });
        element.addEventListener('mouseenter', () => { hovered = true; sync(); });
        element.addEventListener('mouseleave', () => { hovered = false; sync(); });
        element.addEventListener('focusin', () => { focused = true; sync(); });
        element.addEventListener('focusout', event => { focused = element.contains(event.relatedTarget); sync(); });
        document.addEventListener('visibilitychange', sync);
        motion.addEventListener('change', sync);
        sync();
    });
}
