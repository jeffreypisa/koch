import Tab from 'bootstrap/js/dist/tab';
import { horizontalSwipe } from '../plugins/horizontalSwipe.js';

export function kochReviews() {
    document.querySelectorAll('[data-koch-review]').forEach(review => {
        const tablist = review.querySelector('[role="tablist"]');
        const tabScroller = review.querySelector('[data-review-tabs]');
        const tabs = [...tablist.querySelectorAll('[role="tab"]')];
        const quotes = review.querySelector('.koch-review-quotes');
        const adjacentTab = direction => tabs[tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true') + direction];
        const step = direction => {
            const tab = adjacentTab(direction);
            if (!tab) return;
            const keepPanelFocus = quotes.contains(document.activeElement);
            Tab.getOrCreateInstance(tab).show();
            if (keepPanelFocus) document.getElementById(tab.getAttribute('aria-controls')).focus({preventScroll: true});
        };
        horizontalSwipe(quotes, direction => Boolean(adjacentTab(direction)), step);
        swipeReviewsOnTouch(quotes, step);

        const positionIndicator = () => {
            const active = tablist.querySelector('[aria-selected="true"]');
            tablist.style.setProperty('--review-indicator-x', active.offsetLeft + 'px');
            tablist.style.setProperty('--review-indicator-width', active.offsetWidth + 'px');
        };

        tabs.forEach(tab => {
            const instance = Tab.getOrCreateInstance(tab);
            tab.addEventListener('click', () => instance.show());
            const panel = document.getElementById(tab.getAttribute('aria-controls'));
            panel.tabIndex = 0;
        });

        review.classList.add('reviews-ready');
        positionIndicator();
        tablist.addEventListener('shown.bs.tab', event => {
            positionIndicator();
            const tab = event.target.getBoundingClientRect();
            const viewport = tabScroller.getBoundingClientRect();
            // Reveal the selected tab without scrolling the page away from the quote.
            tabScroller.scrollLeft += Math.min(0, tab.left - viewport.left) + Math.max(0, tab.right - viewport.right);
        });

        const resize = new ResizeObserver(positionIndicator);
        resize.observe(tablist);
    });
}

function swipeReviewsOnTouch(quotes, step) {
    let start;
    quotes.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'touch') return;
        start = event.isPrimary ? {id: event.pointerId, x: event.clientX, y: event.clientY} : null;
    });
    quotes.addEventListener('pointercancel', () => { start = null; });
    quotes.addEventListener('pointerup', event => {
        if (start?.id !== event.pointerId) return;
        const x = start.x - event.clientX;
        const y = start.y - event.clientY;
        start = null;
        if (Math.abs(x) >= 40 && Math.abs(x) > Math.abs(y)) {
            const direction = getComputedStyle(quotes).direction === 'rtl' ? -Math.sign(x) : Math.sign(x);
            step(direction);
        }
    });
}
