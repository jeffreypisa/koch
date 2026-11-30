export function kochFaq() {
    if (!Element.prototype.animate || !document.querySelector('[data-koch-faq]')) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const transitioning = new Map();
    const transition = (item, opening, name) => {
        const answer = item.querySelector(':scope > .koch-faq-answer');
        const start = {
            height: item.open ? `${answer.getBoundingClientRect().height}px` : '0px',
            opacity: item.open ? getComputedStyle(answer).opacity : 0,
        };
        transitioning.get(item)?.animation.cancel();

        if (opening) {
            item.setAttribute('name', name);
            item.open = true;
        } else {
            // Keep the old answer rendered until its animation finishes.
            item.removeAttribute('name');
        }
        answer.inert = !opening;
        answer.setAttribute('data-faq-transition', '');
        const end = {
            height: opening ? `${answer.getBoundingClientRect().height}px` : '0px',
            opacity: opening ? 1 : 0,
        };
        const animation = answer.animate([start, end], { duration: 300, easing: 'ease', fill: 'both' });
        transitioning.set(item, { name, animation });
        animation.onfinish = () => {
            if (transitioning.get(item)?.animation !== animation) return;
            if (!opening) {
                item.open = false;
                item.setAttribute('name', name);
            }
            answer.inert = false;
            answer.removeAttribute('data-faq-transition');
            transitioning.delete(item);
            animation.cancel();
        };
    };

    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) transitioning.forEach(({ animation }) => animation.finish());
    });
    document.addEventListener('click', event => {
        const item = event.target.closest('[data-koch-faq] .koch-faq-item > summary')?.parentElement;
        if (!item || reducedMotion.matches || event.defaultPrevented) return;
        const currentName = item.getAttribute('name');
        const name = currentName || transitioning.get(item)?.name;
        if (!name) return;

        event.preventDefault();
        const opening = !item.open || !currentName;
        if (opening) {
            for (const other of item.parentElement.querySelectorAll(':scope > .koch-faq-item[open][name]')) {
                if (other !== item && other.getAttribute('name') === name) transition(other, false, name);
            }
        }
        transition(item, opening, name);
    });
}
