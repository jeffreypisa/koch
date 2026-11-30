import Tab from 'bootstrap/js/dist/tab';
import { horizontalSwipe } from '../plugins/horizontalSwipe.js';

export function kochReviews() {
    document.querySelectorAll('[data-koch-review]').forEach(review => {
        const tablist = review.querySelector('[role="tablist"]');
        const tabs = [...tablist.querySelectorAll('[role="tab"]')];
        const adjacentTab = direction => tabs[tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true') + direction];
        horizontalSwipe(review.querySelector('.koch-review-quotes'),
            direction => Boolean(adjacentTab(direction)),
            direction => Tab.getOrCreateInstance(adjacentTab(direction)).show());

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
            event.target.scrollIntoView({block: 'nearest', inline: 'nearest'});
        });

        const resize = new ResizeObserver(positionIndicator);
        resize.observe(tablist);
    });
}
