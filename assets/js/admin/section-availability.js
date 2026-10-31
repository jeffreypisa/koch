(() => {
    'use strict';
    const unavailable = window.skeletorUnavailableSections;

    window.acf.addAction('new_field/name=stroken', field => {
        // Keep all layout definitions and saved rows intact; limit only new additions.
        const menu = window.jQuery(field.$popup().html());
        menu.find('[data-layout]').each(function () {
            if (unavailable.includes(this.dataset.layout)) this.parentElement.remove();
        });
        field.$popup().html(menu.prop('outerHTML'));

        field.$layouts().each(function () {
            if (unavailable.includes(this.dataset.layout)) {
                window.jQuery(this).find('[data-name="duplicate-layout"]').remove();
            }
        });

        const add = field.add;
        field.add = function (args) {
            if (unavailable.includes(args.layout)) return false;
            return add.call(this, args);
        };
        const duplicate = field.duplicateLayout;
        field.duplicateLayout = function (layout) {
            if (unavailable.includes(layout.data('layout'))) return false;
            return duplicate.call(this, layout);
        };

        if (!menu.find('[data-layout]').length) {
            field.$('[data-name="add-layout"]').hide();
            field.$('.no-value-message').text('Er zijn geen stroken beschikbaar om toe te voegen.');
        }
    });
})();
