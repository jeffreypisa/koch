import Swiper from 'swiper/bundle';
import { photoFadeDuration } from './kochPhotoTransition.js';

const holdDuration = 6500;

export function kochHeroCarousel() {
    const track = document.querySelector('[data-hero-track]');
    if (!track) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const swiper = new Swiper(track, {
        effect: 'fade',
        fadeEffect: { crossFade: true },
        speed: photoFadeDuration,
        rewind: true,
        allowTouchMove: false,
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
    motion.addEventListener('change', schedule);
    const menu = document.querySelector('[data-takeover-menu]');
    menu?.addEventListener('takeover:opened', schedule);
    menu?.addEventListener('takeover:closed', schedule);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.intersectionRatio >= .35;
            schedule();
        }, { threshold: .35 }).observe(track);
    } else {
        schedule();
    }
}
