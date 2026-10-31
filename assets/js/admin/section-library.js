/* global skeletorLibrary, jQuery, acf */
(function ($) {
    'use strict';
    document.addEventListener('click', async event => {
        const button = event.target.closest('[data-save-library]');
        if (!button) return;
        const box = button.closest('.inside');
        const message = box.querySelector('[data-library-message]');
        button.disabled = true;
        try {
            const response = await fetch(skeletorLibrary.url, {method: 'POST', body: new URLSearchParams({action: 'skeletor_section_library', nonce: skeletorLibrary.nonce, id: button.dataset.saveLibrary, title: box.querySelector('#library-title').value, row: box.querySelector('#library-row').value})});
            const result = await response.json();
            message.textContent = result.data?.message || 'Opslaan is mislukt.';
            if (result.success) { const link = document.createElement('a'); link.href = result.data.url; link.textContent = ' Sjabloon bekijken'; message.append(link); }
        } catch { message.textContent = 'Opslaan is mislukt. Probeer opnieuw.'; }
        finally { button.disabled = false; }
    });
    function describe(row) {
        const copy = row.find('[data-key="field_library_mode"] select').val() === 'copy';
        const id = Number(row.find('[data-key="field_library_template"] select').val());
        const template = skeletorLibrary.templates.find(item => item.id === id);
        let note = row.children('.skeletor-template-note');
        if (!note.length) note = $('<p class="skeletor-template-note"></p>').appendTo(row);
        note.text(copy ? 'Bij opslaan wordt dit sjabloon toegevoegd als bewerkbare stroken.' : 'Gekoppeld sjabloon: wijzigingen in het sjabloon worden hier gevolgd.');
        if (template?.editUrl) $('<a>', {href: template.editUrl, target: '_blank', rel: 'noopener', text: 'Sjabloon bewerken ↗'}).appendTo(note);
    }
    function referenceLink(field) {
        const template = skeletorLibrary.templates.find(item => item.id === Number(field.find('select').val()));
        field.find('[data-template-edit]').remove();
        if (template?.editUrl) $('<p data-template-edit>').append($('<a>', {href: template.editUrl, target: '_blank', rel: 'noopener', text: 'Sjabloon bewerken ↗'})).appendTo(field.children('.acf-input'));
    }
    acf.addAction('new_field/type=post_object', field => {
        if (field.$el.hasClass('skeletor-template-reference')) referenceLink(field.$el);
    });
    $(document).on('change', '.skeletor-template-reference select', function () { referenceLink($(this).closest('.skeletor-template-reference')); });
    function chooseTemplate(field, trigger) {
        if (!field.validateAdd() || document.querySelector('#skeletor-template-dialog')) return;
        const dialog = document.createElement('dialog');
        let added = false;
        dialog.id = 'skeletor-template-dialog';
        dialog.setAttribute('aria-labelledby', 'skeletor-template-title');
        dialog.innerHTML = '<div class="skeletor-template-heading"><h2 id="skeletor-template-title">Sjabloon toevoegen</h2><button type="button" class="button" data-cancel>Sluiten</button></div><p>Kies een sjabloon en hoe je het wilt toevoegen.</p><label for="skeletor-template-search">Sjablonen zoeken</label><input type="search" id="skeletor-template-search" placeholder="Zoek op naam…" autocomplete="off"><p data-results role="status" aria-live="polite"></p><fieldset class="skeletor-template-list"><legend class="screen-reader-text">Beschikbare sjablonen</legend></fieldset><p data-empty hidden>Geen sjablonen gevonden. Probeer een andere zoekterm.</p><div class="skeletor-template-choices"><button type="button" class="button button-primary" data-mode="linked" disabled><strong>Gekoppeld toevoegen</strong><span>Volgt wijzigingen in het sjabloon.</span></button><button type="button" class="button" data-mode="copy" disabled><strong>Als bewerkbare stroken toevoegen</strong><span>Wordt bij opslaan zelfstandige inhoud.</span></button></div>';
        const list = dialog.querySelector('.skeletor-template-list');
        const search = dialog.querySelector('#skeletor-template-search');
        const buttons = dialog.querySelectorAll('[data-mode]');
        skeletorLibrary.templates.forEach(template => {
            const label = document.createElement('label');
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'skeletor-template-choice';
            radio.value = template.id;
            label.append(radio, document.createTextNode(template.title));
            list.append(label);
        });
        function filter() {
            const query = search.value.trim().toLocaleLowerCase('nl');
            let count = 0;
            list.querySelectorAll('label').forEach(label => {
                label.hidden = !label.textContent.toLocaleLowerCase('nl').includes(query);
                if (label.hidden) label.querySelector('input').checked = false;
                else count++;
            });
            dialog.querySelector('[data-results]').textContent = `${count} ${count === 1 ? 'sjabloon' : 'sjablonen'}`;
            dialog.querySelector('[data-empty]').hidden = count > 0;
            buttons.forEach(button => { button.disabled = !list.querySelector('input:checked'); });
        }
        search.addEventListener('input', filter);
        list.addEventListener('change', () => buttons.forEach(button => { button.disabled = false; }));
        dialog.addEventListener('click', event => {
            const button = event.target.closest('[data-mode]');
            if (!button) return;
            const selected = list.querySelector('input:checked');
            if (!selected || !field.validateAdd()) return;
            const template = skeletorLibrary.templates.find(item => item.id === Number(selected.value));
            const row = field.add({layout: 'bibliotheek'});
            if (!row || !row.length) return;
            row.find('[data-key="field_library_mode"] select').val(button.dataset.mode).trigger('change');
            row.find('[data-key="field_library_template"] select').append(new Option(template.title, template.id, true, true)).trigger('change');
            describe(row);
            added = true;
            dialog.close();
            row.find('[data-key="field_library_template"] .select2-selection').trigger('focus');
        });
        dialog.querySelector('[data-cancel]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('close', () => { dialog.remove(); if (!added) trigger.focus(); });
        document.body.append(dialog);
        dialog.showModal();
        filter();
        search.focus();
    }
    $(document).on('change', '[data-key="field_library_template"] select, [data-key="field_library_mode"] select', function () {
        const row = $(this).closest('.layout[data-layout="bibliotheek"]');
        if (row.length) describe(row);
    });
    acf.addAction('append', $root => {
        $root.filter('.layout[data-layout="bibliotheek"]').add($root.find('.layout[data-layout="bibliotheek"]')).each(function () { describe($(this)); });
    });
    acf.addAction('new_field/name=stroken', field => {
        // Retain the schema and saved rows, but keep templates out of the strip picker.
        const popup = $(field.$popup().html());
        popup.find('[data-layout="bibliotheek"]').closest('li').remove();
        field.$popup().html(popup.prop('outerHTML'));
        field.$layouts().filter('[data-layout="bibliotheek"]').each(function () {
            describe($(this));
            if (!skeletorLibrary.canAdd) $(this).find('[data-name="duplicate-layout"]').remove();
        });
        if (!skeletorLibrary.canAdd) return;
        field.$control().children('.acf-actions').each(function () {
            const button = $('<button type="button" class="button" data-add-template>Sjabloon toevoegen</button>');
            $(this).addClass('skeletor-section-actions');
            button.insertBefore($(this).children('[data-name="add-layout"]')).on('click', () => chooseTemplate(field, button[0]));
        });
        field.$('.no-value-message').text('Voeg een strook of sjabloon toe.');
    }, 30);
})(jQuery);
