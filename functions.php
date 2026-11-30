<?php
/** Blanco boots independently of Skeletor and its database options. */
if (!is_file(__DIR__ . '/vendor/autoload.php')) {
    add_action('admin_notices', static function () { echo '<div class="notice notice-error"><p>Blanco: installeer de Composer-afhankelijkheden.</p></div>'; });
    return;
}
require_once __DIR__ . '/vendor/autoload.php';
Timber\Timber::init();
Timber\Timber::$dirname = ['views', 'components/library'];
require_once __DIR__ . '/src/Theme.php';
require_once __DIR__ . '/src/Fields.php';
require_once __DIR__ . '/src/Components.php';
new Blanco\Theme();
new Blanco\Fields();
new Blanco\Components();

function blanco_translate(string $text): string { return __($text, 'blanco'); }
require_once __DIR__.'/components/library/icon/Icon.php';
require_once __DIR__.'/components/library/filter/Filter.php';
require_once __DIR__.'/src/Navigation.php';
require_once __DIR__.'/src/Archive.php';
require_once __DIR__.'/src/ImageRatios.php';
require_once __DIR__.'/src/ImageCrops.php';
require_once __DIR__.'/src/SvgUploads.php';
require_once __DIR__.'/src/Search.php';
new Components_Icon();
new Components_Filter();
new Blanco\Navigation();
new Blanco\Archive();
if (Blanco\Theme::config()['modules']['image_crops']) new BlancoImageCrops();
if (Blanco\Theme::config()['modules']['svg_uploads']) new BlancoSvgUploads();
if (Blanco\Theme::config()['modules']['search']) new BlancoSearch();

foreach (['ContentTypes','WordPressDefaults','Sections','Content','WebsiteContent','Integrations','Modules','WorkspaceIntegration','ContentHistory','Cache','DateColumns'] as $class) { require_once __DIR__.'/src/'.$class.'.php'; $name='Blanco\\'.$class; new $name(); }

require_once __DIR__.'/src/Koch.php';
new Koch\Site();

require_once __DIR__.'/src/KochNavigation.php';
new Koch\Navigation();
require_once __DIR__.'/src/KochPages.php';
new Koch\Pages();
