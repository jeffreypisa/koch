<?php
namespace Blanco;
use Timber\Timber;
final class Navigation {
    public function __construct() {
        add_filter('timber/context', [$this, 'context']);
        add_filter('body_class', [$this, 'body_classes']);
    }
    public static function settings(): array {
        $settings = apply_filters('blanco_header', Theme::config()['header']);
        $settings['mode'] = in_array($settings['mode'], ['normal','mega_dropdown','takeover'], true) ? $settings['mode'] : 'mega_dropdown';
        $settings['scroll'] = in_array($settings['scroll'], ['static','fixed','reveal'], true) ? $settings['scroll'] : 'reveal';
        return $settings;
    }
    public function body_classes(array $classes): array {
        $settings = self::settings();
        if ($settings['transparent']) { $classes[] = 'header-transparent'; $classes[] = 'header-contrast-'.$settings['contrast']; }
        if ($settings['topbar'] !== '' || (Theme::config()['modules']['bars'] && !empty(WebsiteContent::data()['meldingen']))) $classes[] = 'has-topbar';
        return $classes;
    }
    public function context(array $context): array {
        $settings = self::settings();
        $context['header_menu'] = has_nav_menu('primary') ? Timber::get_menu('primary') : null;
        $context['mobile_menu'] = has_nav_menu('mobile') ? Timber::get_menu('mobile') : null;
        $context['takeover_primary_menu'] = has_nav_menu('takeover_primary') ? Timber::get_menu('takeover_primary') : $context['header_menu'];
        $context['takeover_secondary_menus'] = [];
        for ($i=1; $i<=3; $i++) if (has_nav_menu('takeover_secondary_'.$i)) $context['takeover_secondary_menus'][] = Timber::get_menu('takeover_secondary_'.$i);
        $context['header_menu_mode'] = $settings['mode'];
        $context['header_scroll_mode'] = $settings['scroll'];
        $context['header_menu_breakpoint'] = $settings['breakpoint'];
        $context['mega_dropdown_interaction'] = $settings['interaction'];
        $context['header_topbar'] = $settings['topbar'];
        $context['header_dossier_url'] = $settings['dossier_url'] ?? '';
        $context['header_navigation'] = ['hover'=>'underline','active'=>'underline','link_class'=>'fw-medium','list_class'=>'gap-4'];
        $logo = (int)get_theme_mod('custom_logo');
        $context['brand'] = ['logo'=>$logo ? wp_get_attachment_image_url($logo,'full') : '', 'logo_dark'=>'', 'logo_frame'=>''];
        $context['company'] = ['show_mobile'=>false];
        return $context;
    }
}
