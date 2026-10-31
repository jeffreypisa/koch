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
    });
}
