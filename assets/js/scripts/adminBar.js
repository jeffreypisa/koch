/** Account for WordPress's fixed desktop bar and scrolling mobile bar. */
export function adminBar() {
    const bar = document.getElementById('wpadminbar');
    if (!bar) return;
    let scheduled = false;
    const update = () => {
        scheduled = false;
        const box = bar.getBoundingClientRect();
        const visible = Math.max(0, Math.min(box.height, box.bottom));
        document.documentElement.style.setProperty('--blanco-adminbar-visible', `${visible}px`);
    };
    const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(schedule).observe(bar);
}
