/* global jQuery, acf, blancoCrops */
(function ($) {
    'use strict';
    const request = async (id, mode = 'get', extra = {}) => {
        const body = new URLSearchParams({action: 'blanco_image_crops', nonce: blancoCrops.nonce, id, mode, ...extra});
        const response = await fetch(blancoCrops.url, {method: 'POST', body});
        const result = await response.json();
        if (!result.success) throw new Error(result.data?.message || 'De uitsnedes konden niet worden geladen.');
        // WordPress encodes an empty PHP map as []; ratio keys must remain JSON object keys.
        result.data.crops.ratios = {...result.data.crops.ratios};
        return result.data;
    };
    let loading = false;
    async function open(id, trigger) {
        if (loading || document.querySelector('#blanco-crop-dialog')) return;
        loading = true;
        let data;
        try { data = await request(id); }
        catch (error) { window.alert(error.message); loading = false; return; }
        loading = false;
        const dialog = document.createElement('dialog');
        dialog.id = 'blanco-crop-dialog';
        dialog.setAttribute('aria-labelledby', 'blanco-crop-title');
        dialog.innerHTML = `<div class="crop-heading"><h2 id="blanco-crop-title">Uitsnedes aanpassen</h2><button type="button" class="button" data-close>Sluiten</button></div>
            <p>Verschuif de foto of gebruik de schuifregelaars. Het originele bestand blijft behouden.</p>
            <label>Beeldverhouding <select data-ratio></select></label>
            <div class="crop-stage"><img alt="Voorbeeld van de uitsnede" draggable="false"></div>
            <div class="crop-controls"><label>Horizontale positie<input data-x type="range" min="0" max="1" step="0.001"></label><label>Verticale positie<input data-y type="range" min="0" max="1" step="0.001"></label><label>Inzoomen<input data-zoom type="range" min="1" max="8" step="0.01"></label></div>
            <p data-state></p><p data-message role="status" aria-live="polite"></p>
            <div class="crop-actions"><button type="button" class="button" data-auto>Automatische uitsnede</button><button type="button" class="button" data-focus>Gebruik dit focuspunt voor automatische uitsnedes</button><button type="button" class="button button-primary" data-save>Alle uitsnedes opslaan</button></div>`;
        const select = dialog.querySelector('[data-ratio]');
        Object.entries(data.ratios).forEach(([key, ratio]) => select.add(new Option(ratio.label, key)));
        const stage = dialog.querySelector('.crop-stage');
        const img = stage.querySelector('img');
        img.src = data.source;
        const inputs = Object.fromEntries(['x', 'y', 'zoom'].map(key => [key, dialog.querySelector(`[data-${key}]`)]));
        let dirty = false;
        let saving = false;
        const message = dialog.querySelector('[data-message]');
        const current = () => data.crops.ratios[select.value] || data.crops.focus || {x: .5, y: .5, zoom: 1};
        const rect = () => {
            const ratio = data.ratios[select.value];
            const choice = current();
            const w = Math.min(data.width, data.height * ratio.w / ratio.h) / choice.zoom;
            const h = w * ratio.h / ratio.w;
            return {w, h, x: Math.max(0, Math.min(data.width - w, choice.x * data.width - w / 2)), y: Math.max(0, Math.min(data.height - h, choice.y * data.height - h / 2))};
        };
        function draw(sync = false) {
            const choice = current();
            const ratio = data.ratios[select.value];
            stage.style.aspectRatio = `${ratio.w} / ${ratio.h}`;
            stage.style.width = `${Math.min(560, dialog.clientWidth - 48, window.innerHeight * .5 * ratio.w / ratio.h)}px`;
            const r = rect();
            img.style.width = `${data.width / r.w * 100}%`;
            img.style.height = `${data.height / r.h * 100}%`;
            img.style.left = `${-r.x / r.w * 100}%`;
            img.style.top = `${-r.y / r.h * 100}%`;
            if (sync) Object.entries(inputs).forEach(([key, input]) => { input.value = choice[key]; });
            dialog.querySelector('[data-state]').textContent = data.crops.ratios[select.value] ? 'Eigen uitsnede voor deze verhouding.' : 'Automatische uitsnede vanuit het focuspunt.';
        }
        function update(choice) { data.crops.ratios[select.value] = choice; dirty = true; message.textContent = 'Nog niet opgeslagen.'; draw(true); }
        Object.values(inputs).forEach(input => input.addEventListener('input', () => update(Object.fromEntries(Object.entries(inputs).map(([key, control]) => [key, Number(control.value)])))));
        select.addEventListener('change', () => draw(true));
        let drag;
        stage.addEventListener('pointerdown', event => { if (saving) return; drag = {x: event.clientX, y: event.clientY, choice: {...current()}, rect: rect()}; stage.setPointerCapture(event.pointerId); });
        stage.addEventListener('pointermove', event => {
            if (!drag) return;
            const scale = drag.rect.w / stage.clientWidth;
            update({...drag.choice, x: Math.max(0, Math.min(1, drag.choice.x - (event.clientX - drag.x) * scale / data.width)), y: Math.max(0, Math.min(1, drag.choice.y - (event.clientY - drag.y) * scale / data.height))});
        });
        stage.addEventListener('pointerup', () => { drag = null; });
        stage.addEventListener('pointercancel', () => { drag = null; });
        dialog.querySelector('[data-auto]').addEventListener('click', () => { delete data.crops.ratios[select.value]; dirty = true; draw(true); message.textContent = 'Nog niet opgeslagen.'; });
        dialog.querySelector('[data-focus]').addEventListener('click', () => { const choice = current(); data.crops.focus = {x: choice.x, y: choice.y, zoom: 1}; dirty = true; message.textContent = 'Het focuspunt geldt voor verhoudingen zonder eigen uitsnede. Nog niet opgeslagen.'; });
        const close = () => { if (!saving && (!dirty || window.confirm('Sluiten zonder de gewijzigde uitsnedes op te slaan?'))) dialog.close(); };
        dialog.querySelector('[data-close]').addEventListener('click', close);
        dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
        dialog.addEventListener('close', () => { dialog.remove(); trigger?.focus(); });
        dialog.querySelector('[data-save]').addEventListener('click', async () => {
            saving = true;
            dialog.querySelectorAll('button,input,select').forEach(el => { el.disabled = true; });
            message.textContent = 'Uitsnedes worden opgeslagen…';
            try { data = await request(id, 'save', {version: data.version, crops: JSON.stringify(data.crops)}); dirty = false; message.textContent = 'Alle uitsnedes zijn opgeslagen.'; }
            catch (error) { message.textContent = error.message; }
            finally { saving = false; dialog.querySelectorAll('button,input,select').forEach(el => { el.disabled = false; }); draw(true); }
        });
        document.body.append(dialog);
        dialog.showModal();
        window.addEventListener('resize', redraw);
        function redraw() { draw(); }
        dialog.addEventListener('close', () => window.removeEventListener('resize', redraw));
        draw(true);
    }
    $(document).on('click', '[data-image-crops]', function (event) { event.preventDefault(); open(Number(this.dataset.imageCrops), this); });
    function imageFields($root) {
        $root = $root || $(document);
        $root.find('.acf-field-image').addBack('.acf-field-image').each(function () {
            if ($(this).find('[data-open-image-crops]').length) return;
            $('<button type="button" class="button" data-open-image-crops>Uitsnedes aanpassen</button>').appendTo($(this).find('.acf-input').first());
        });
    }
    $(document).on('click', '[data-open-image-crops]', function () {
        const id = Number($(this).closest('.acf-field-image').find('input[type="hidden"]').first().val());
        if (id) open(id, this); else window.alert('Kies eerst een afbeelding.');
    });
    if (window.acf) { acf.addAction('ready', imageFields); acf.addAction('append', imageFields); }
})(jQuery);
