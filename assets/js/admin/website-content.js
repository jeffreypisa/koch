(function () {
    'use strict';
    document.addEventListener('DOMContentLoaded', function () {
        var form = document.querySelector('.swc-form');
        if (!form) return;
        var tabs = Array.from(form.querySelectorAll('[role="tab"]'));
        var dirty = false, submitting = false, firstError = false;
        var status = form.querySelector('.swc-status');
        function activate(tab, focus) {
            tabs.forEach(function (item) {
                var selected = item === tab;
                item.setAttribute('aria-selected', String(selected));
                item.tabIndex = selected ? 0 : -1;
                document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
            });
            form.elements.content_tab.value = tab.dataset.area;
            var url = new URL(window.location.href);
            url.searchParams.set('tab', tab.dataset.area);
            window.history.replaceState(null, '', url);
            if (focus) tab.focus();
            window.dispatchEvent(new Event('resize'));
        }
        tabs.forEach(function (tab, index) {
            tab.addEventListener('click', function () { activate(tab, false); });
            tab.addEventListener('keydown', function (event) {
                var next;
                if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
                if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
                if (event.key === 'Home') next = 0;
                if (event.key === 'End') next = tabs.length - 1;
                if (next !== undefined) { event.preventDefault(); activate(tabs[next], true); }
            });
        });
        form.querySelectorAll('details.swc-field-group').forEach(function (group) {
            group.addEventListener('toggle', function () {
                if (group.open) window.dispatchEvent(new Event('resize'));
            });
        });
        function changed() {
            dirty = true;
            status.textContent = 'Je hebt wijzigingen. Klik op ‘Alles opslaan’ als je klaar bent.';
        }
        form.addEventListener('input', changed);
        form.addEventListener('change', changed);
        function revealError(element) {
            var group = element.closest('details.swc-field-group');
            if (group) group.open = true;
            var panel = element.closest('.swc-panel');
            if (panel && !firstError) {
                activate(document.getElementById(panel.getAttribute('aria-labelledby')), false);
                firstError = true;
            }
        }
        form.addEventListener('invalid', function (event) { revealError(event.target); }, true);
        form.addEventListener('submit', function () { firstError = false; });
        if (window.acf) {
            window.acf.addAction('invalid_field', function (field) { revealError(field.$el[0]); });
            window.acf.addAction('validation_failure', function () {
                submitting = false;
                firstError = false;
                status.textContent = 'Controleer de gemarkeerde velden. Je wijzigingen zijn nog niet opgeslagen.';
            });
            window.acf.addAction('submit', function () { submitting = true; });
        }
        if (window.tinymce) {
            function watch(editor) { editor.on('change input undo redo', changed); }
            window.tinymce.editors.forEach(watch);
            window.tinymce.on('AddEditor', function (event) { watch(event.editor); });
        }
        window.addEventListener('beforeunload', function (event) {
            if (dirty && !submitting) { event.preventDefault(); event.returnValue = ''; }
        });
    });
}());
