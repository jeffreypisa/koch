export function kochMenu() {
    const menu = document.querySelector('[data-koch-menu]');
    if (!menu) return;
    const choices = [...menu.querySelectorAll('[data-koch-area]')];
    const panels = [...menu.querySelectorAll('[data-koch-panel]')];
    const preview = menu.querySelector('[data-koch-menu-preview]');
    const select = (slug = '') => {
        if (slug && !choices.some(button => button.dataset.kochArea === slug)) return;
        const changed = menu.dataset.activeArea !== slug;
        menu.dataset.activeArea = slug;
        choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.kochArea === slug)));
        panels.forEach(panel => {
            const active = panel.dataset.kochPanel === slug;
            panel.hidden = !active;
            panel.inert = !active;
        });
        if (preview) preview.hidden = Boolean(slug);
        if (changed) menu.dispatchEvent(new CustomEvent('koch:area-changed', { detail: { slug } }));
    };
    menu.querySelector('[data-koch-menu-reset]')?.addEventListener('click', event => { event.preventDefault(); select(); });
    choices.forEach((button, index) => {
        button.addEventListener('click', () => select(button.dataset.kochArea));
        button.addEventListener('focus', () => select(button.dataset.kochArea));
        button.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && matchMedia('(hover:hover) and (pointer:fine)').matches) select(button.dataset.kochArea);
        });
        button.addEventListener('keydown', event => {
            const shift = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[event.key];
            let target = shift ? (index + shift + choices.length) % choices.length : event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 : null;
            if (target === null) return;
            event.preventDefault(); choices[target].focus();
        });
    });
    menu.addEventListener('takeover:opened', () => select());
    menu.addEventListener('takeover:closed', () => select());
    select();
}
