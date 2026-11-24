import Tab from 'bootstrap/js/dist/tab';

export function kochAreaTabs() {
    document.querySelectorAll('[data-area-tabs]').forEach(group => {
        const list = group.querySelector('[data-area-tablist]');
        const tabs = [...list.querySelectorAll('[data-area-tab]')];
        const panels = [...group.querySelectorAll('[data-area-panel]')];
        const initial = tabs.find(tab => tab.dataset.areaTab === group.dataset.defaultArea) || tabs[0];
        if (!initial) return;
        // Apply the tab presentation only after JS is available: without it every area remains readable.
        list.setAttribute('role', 'tablist');
        list.setAttribute('aria-label', 'Rechtsgebieden');
        group.querySelector('[data-area-panels]').classList.add('tab-content');
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab === initial);
            tab.setAttribute('data-bs-toggle', 'tab');
            tab.parentElement.setAttribute('role', 'presentation');
        });
        panels.forEach(panel => {
            panel.classList.add('tab-pane');
            const active = panel.dataset.areaPanel === initial.dataset.areaTab;
            panel.classList.toggle('active', active);
            panel.classList.toggle('show', active);
        });
        tabs.forEach(tab => Tab.getOrCreateInstance(tab));
        list.addEventListener('click', event => {
            if (!event.target.closest('[data-area-tab]')) return;

            const top = list.getBoundingClientRect().top;
            const header = document.querySelector('.header');
            const toolbar = document.getElementById('wpadminbar');
            const toolbarHeight = toolbar && getComputedStyle(toolbar).position === 'fixed' ? toolbar.offsetHeight : 0;
            const headerWillShow = header?.dataset.scrollMode === 'fixed' ||
                (top < toolbarHeight - 1 && header?.classList.contains('is-sticky'));
            const distance = top - toolbarHeight - (headerWillShow ? header.offsetHeight : 0);
            if (Math.abs(distance) <= 1) return;

            window.scrollTo({
                top: window.scrollY + distance,
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            });
        });
        const mobile = group.querySelector('[data-area-mobile]');
        if (mobile) {
            const list = mobile.querySelector('[data-area-mobile-list]');
            const panels = [...mobile.querySelectorAll('[data-area-mobile-panel]')];
            const buttons = [...mobile.querySelectorAll('[data-area-mobile-open]')];
            let opener;
            const select = slug => {
                list.hidden = Boolean(slug); list.inert = Boolean(slug);
                buttons.forEach(button => button.setAttribute('aria-expanded', String(button.dataset.areaMobileOpen === slug)));
                panels.forEach(panel => { panel.hidden = panel.dataset.areaMobilePanel !== slug; panel.inert = panel.hidden; });
                mobile.dispatchEvent(new CustomEvent('koch:mobile-area-changed', {bubbles:true}));
            };
            buttons.forEach(button => button.addEventListener('click', () => {
                opener = button;
                const tab = tabs.find(tab => tab.dataset.areaTab === button.dataset.areaMobileOpen);
                if (tab) Tab.getOrCreateInstance(tab).show();
                select(button.dataset.areaMobileOpen);
                panels.find(panel => !panel.hidden)?.querySelector('a')?.focus({preventScroll:true});
            }));
            mobile.querySelectorAll('[data-area-mobile-back]').forEach(button => button.addEventListener('click', () => {
                select(''); opener?.focus({preventScroll:true});
            }));
            mobile.addEventListener('keydown', event => {
                if (event.key !== 'Escape' || !list.hidden) return;
                event.preventDefault(); select(''); opener?.focus({preventScroll:true});
            });
            mobile.hidden = false; group.classList.add('has-mobile-areas');
        }
    });
}
