import Swiper from 'swiper/bundle';
import { swipeSwiper } from '../plugins/horizontalSwipe.js';
import { photoFadeDuration } from './kochPhotoTransition.js';

export function kochHeroCarousel() {
    const track = document.querySelector('[data-hero-track]');
    if (!track) return;

    const holdDuration = Number(track.dataset.heroInterval) || 5000;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const swiper = new Swiper(track, {
        effect: 'fade',
        fadeEffect: { crossFade: true },
        speed: motion.matches ? 0 : photoFadeDuration,
        rewind: true,
        simulateTouch: false,
        a11y: false,
    });

    let visible = !('IntersectionObserver' in window);
    let timer;

    function schedule() {
        window.clearTimeout(timer);
        if (motion.matches || !visible || document.hidden || document.body.classList.contains('takeovermenu-open')) return;
        timer = window.setTimeout(() => {
            swiper.slideNext();
            schedule();
        }, holdDuration);
    }

    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => {
        swiper.params.speed = motion.matches ? 0 : photoFadeDuration;
        schedule();
    });
    swipeSwiper(swiper, schedule);
    swiper.on('touchEnd', schedule);
    const menu = document.querySelector('[data-takeover-menu]');
    menu?.addEventListener('takeover:opened', schedule);
    menu?.addEventListener('takeover:closed', schedule);
    if ('IntersectionObserver' in window) {
        // Observe the fixed column so the opening mask doesn't affect the autoplay timer.
        new IntersectionObserver(([entry]) => {
            visible = entry.intersectionRatio >= .35;
            schedule();
        }, { threshold: .35 }).observe(track.closest('.koch-hero-image'));
    } else {
        schedule();
    }
}
