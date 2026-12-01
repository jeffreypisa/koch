import { filter } from './scripts/filter.js';

filter(form => {
    if (!form.hasAttribute('data-scroll-to-filters')) return;

    const top = form.getBoundingClientRect().top;
    const header = document.querySelector('.header');
    const toolbar = document.getElementById('wpadminbar');
    const toolbarHeight = toolbar && getComputedStyle(toolbar).position === 'fixed' ? toolbar.offsetHeight : 0;
    const scrollMargin = parseFloat(getComputedStyle(form).scrollMarginTop) || 0;
    const topOffset = toolbarHeight + scrollMargin;
    const scrollsUp = top < topOffset;
    // Scrolling back up can reveal a header that has already become sticky.
    const headerWillShow = header?.dataset.scrollMode === 'fixed' ||
        (header?.classList.contains('is-sticky') && (!header.classList.contains('hidden') || scrollsUp));
    const offset = topOffset + (headerWillShow ? header.offsetHeight : 0);
    const distance = top - offset;
    if (Math.abs(distance) <= 1) return;

    if (headerWillShow && header.dataset.scrollMode === 'reveal') {
        document.addEventListener('scrollend', () => {
            requestAnimationFrame(() => {
                if (header.classList.contains('is-sticky') && !header.classList.contains('hidden')) return;

                // The reveal threshold can leave the header hidden after the scroll settles.
                const settledTop = form.getBoundingClientRect().top;
                if (Math.abs(settledTop - offset) <= 1) {
                    window.scrollBy({top: settledTop - topOffset, behavior: 'instant'});
                }
            });
        }, {once: true});
    }

    window.scrollTo({
        top: window.scrollY + distance,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
});
