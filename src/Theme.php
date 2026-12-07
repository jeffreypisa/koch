<?php
namespace Blanco;
use Timber\Timber;
use Timber\Menu;
final class Theme {
    public function __construct() {
        add_filter('timber/twig/environment/options', static function ($options) { $options['autoescape'] = 'html'; return $options; });
        add_action('after_setup_theme', [$this, 'setup']);
        add_action('wp_enqueue_scripts', [$this, 'assets']);
        add_action('pre_get_posts', static function ($query) {
            if (is_admin() || !$query->is_main_query() || $query->is_singular() || $query->get('orderby')) return;
            // Stable tie-breaking prevents duplicate/missing items when dates match.
            $query->set('orderby', $query->is_search()
                ? ['relevance' => 'DESC', 'date' => 'DESC', 'ID' => 'DESC']
                : ['date' => 'DESC', 'ID' => 'DESC']);
        });
        add_filter('timber/context', [$this, 'context']);
        add_filter('acf/settings/save_json', static fn() => get_template_directory() . '/acf-json');
        add_filter('acf/settings/load_json', static function ($paths) {
            $paths[] = get_template_directory() . '/acf-json'; return array_unique($paths);
        });
        add_action('admin_notices', static function () {
            if (!function_exists('acf_add_local_field_group')) echo '<div class="notice notice-error"><p>Blanco gebruikt ACF Pro voor de stroken. Activeer ACF Pro.</p></div>';
        });
    }
    public static function config(): array { static $config; return apply_filters('blanco_config', $config ??= require get_template_directory() . '/config/theme.php'); }
    public function setup(): void {
        load_theme_textdomain('blanco', get_template_directory() . '/languages');
        add_theme_support('title-tag'); add_theme_support('post-thumbnails');
        add_theme_support('html5', ['search-form','comment-form','comment-list','gallery','caption','style','script']);
        add_theme_support('custom-logo'); add_theme_support('responsive-embeds');
        register_nav_menus(self::config()['menus']);
        foreach (self::config()['images'] as $name => $size) add_image_size($name, ...$size);
    }
    public static function asset_version(string $path): string {
        $file = get_template_directory().'/'.$path;
        return wp_get_theme()->get('Version').'.'.(is_file($file) ? filemtime($file) : 0);
    }
    public function assets(): void {
        $v = wp_get_theme()->get('Version'); $base = get_template_directory_uri();
        wp_enqueue_style('blanco', $base . '/dist/main.css', [], self::asset_version('dist/main.css'));
        wp_enqueue_script('blanco', $base . '/dist/main.js', [], self::asset_version('dist/main.js'), true);
        foreach (self::config()['icons'] as $style) {
            wp_enqueue_style('blanco-icons-'.$style, $base.'/assets/fontawesome/css/'.$style.'.min.css', ['blanco-icons'], $v);
        }
        wp_enqueue_style('blanco-icons', $base.'/assets/fontawesome/css/fontawesome.min.css', [], self::asset_version('assets/fontawesome/css/fontawesome.min.css'));
        if ((is_home() || is_archive() || is_search() || is_page(['ons-team', 'veelgestelde-vragen'])) && self::config()['modules']['archive_filters']) {
            wp_enqueue_style('blanco-archive', $base.'/dist/archive.css', ['blanco'], self::asset_version('dist/archive.css'));
            wp_enqueue_script('blanco-archive', $base.'/dist/archive.js', ['blanco'], self::asset_version('dist/archive.js'), true);
            wp_localize_script('blanco-archive','blancoAjax', ['url'=>admin_url('admin-ajax.php'), 'nonce'=>wp_create_nonce('blanco_filter'), 'i18n'=>['showMore'=>'Toon meer','showLess'=>'Toon minder','removeFilter'=>'Verwijder filter %s','searchPrompt'=>'Voer een zoekterm in.']]);
        }
        $needs_slider = false;
        $needs_gallery = false;
        $sections=is_singular() && !post_password_required() ? array_merge(self::sections(get_queried_object_id()),\BlancoSectionLibrary::bottom_sections(get_post_type(),'single')) : ((is_home()||is_post_type_archive()) ? \BlancoSectionLibrary::bottom_sections(is_home()?'post':(string)get_query_var('post_type'),'archive') : []);
        foreach (Sections::prepare($sections) as $section) {
            if(str_contains($section['html'],'js-lightgallery'))$needs_gallery=true;
            if(str_contains($section['html'],'js-swiper'))$needs_slider=true;
        }
        if (apply_filters('blanco_needs_gallery',$needs_gallery) && self::config()['modules']['gallery']) {
            wp_enqueue_style('blanco-gallery', $base.'/dist/gallery.css', ['blanco'], self::asset_version('dist/gallery.css'));
            wp_enqueue_script('blanco-gallery', $base.'/dist/gallery.js', ['blanco'], self::asset_version('dist/gallery.js'), true);
        }
        if(self::config()['modules']['motion']) {
            wp_enqueue_style('blanco-motion',$base.'/dist/motion.css',['blanco'],self::asset_version('dist/motion.css'));
            wp_enqueue_script('blanco-motion',$base.'/dist/motion.js',['blanco'],self::asset_version('dist/motion.js'),true);
        }
        // Custom templates can opt in before wp_head through this filter.
        if (apply_filters('blanco_needs_slider', $needs_slider)) {
            wp_enqueue_style('blanco-slider', $base . '/dist/slider.css', ['blanco'], self::asset_version('dist/slider.css'));
            wp_enqueue_script('blanco-slider', $base . '/dist/slider.js', ['blanco'], self::asset_version('dist/slider.js'), true);
        }
    }
    public function context(array $context): array {
        $context['footer_menu'] = has_nav_menu('footer') ? Timber::get_menu('footer') : null;
        $context['subfooter_menu'] = has_nav_menu('subfooter') ? Timber::get_menu('subfooter') : null;
        $locations = get_nav_menu_locations();
        $context['takeover_footer_links'] = has_nav_menu('takeover_footer')
            ? wp_get_nav_menu_items($locations['takeover_footer']) ?: []
            : WebsiteContent::legacy_footer_links();
        $context['custom_logo'] = get_custom_logo();
        $context['year'] = wp_date('Y');
        $context['page_surface']=Sections::design('page',['background'=>'transparent'])['surface'];
        $context['modules'] = self::config()['modules'];
        return $context;
    }
    public static function sections($id): array {
        return function_exists('get_field') ? (array) (get_field('stroken', $id) ?: []) : [];
    }
    public static function render(string $template, array $data = []): void {
        Timber::render($template, array_merge(Timber::context(), $data));
    }
}
