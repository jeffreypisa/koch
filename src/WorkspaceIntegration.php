<?php
namespace Blanco;

/** Theme-specific help belongs here; the dashboard remains a separate plugin. */
final class WorkspaceIntegration {
    private const MENU_PAGE = 'nav-menus.php';

    public function __construct() {
        // Move the native screen before WordPress records denied submenu entries.
        add_action('_admin_menu', static function() {
            if (get_registered_nav_menus()) remove_submenu_page('themes.php', self::MENU_PAGE);
        });
        add_action('admin_menu', [self::class, 'registerMenus']);
        add_action('load-'.self::MENU_PAGE, static function() {
            global $pagenow;
            if (is_blog_admin() && $pagenow === self::MENU_PAGE) self::allowNativeMenus();
        });
        foreach (['add-menu-item', 'menu-get-metabox', 'menu-locations-save', 'menu-quick-search'] as $action) {
            add_action('wp_ajax_'.$action, [self::class, 'allowNativeMenus'], 0);
        }
        add_filter('websitebeheer_content_types',static function($types){unset($types['post']);return $types;});
        add_filter('websitebeheer_actions',[self::class,'actions']);
        add_filter('websitebeheer_guides',[self::class,'guides']);
        add_filter('websitebeheer_guide_actions',[self::class,'links'],10,2);
        add_filter('websitebeheer_screen_guide',static function($guide,$screen){
            if (($_GET['page'] ?? '')===WebsiteContent::SLUG) return 'websitegegevens';
            if (($screen->post_type ?? '')===\BlancoSectionLibrary::TYPE && \BlancoSectionLibrary::enabled()) return 'sjablonen';
            return $guide;
        },10,2);
    }

    public static function registerMenus(): void {
        if (!get_registered_nav_menus()) return;

        $capability = 'edit_theme_options';
        if (!current_user_can($capability)) {
            if (!self::isMenuEditor(wp_get_current_user())) return;
            $capability = 'edit_others_pages';
        }
        $title = __('Menus');
        add_menu_page($title, $title, $capability, self::MENU_PAGE, '', 'dashicons-menu', 58);
    }

    public static function allowNativeMenus(): void {
        if (!get_registered_nav_menus() || !self::isMenuEditor(wp_get_current_user())) return;

        // Core shares this capability with Appearance. Grant only the checks made by menu requests.
        add_filter('user_has_cap', static function(array $caps, array $required, array $args) {
            if ($args[0] === 'edit_theme_options' && (int) $args[1] === get_current_user_id()) {
                $caps['edit_theme_options'] = true;
            }
            return $caps;
        }, 10, 3);
    }

    private static function isMenuEditor(\WP_User $user): bool {
        return in_array('editor', $user->roles, true) && user_can($user, 'edit_others_pages');
    }

    public static function actions(array $actions): array {
        if (current_user_can('edit_pages')) $actions[]=['title'=>'Websitegegevens aanpassen','text'=>'Contactgegevens, sociale media en algemene teksten.','url'=>admin_url('admin.php?page='.WebsiteContent::SLUG),'icon'=>'admin-settings'];
        return $actions;
    }
    public static function guides(array $guides): array {
        $own=require __DIR__.'/help/customer-guides.php';
        if (!current_user_can('edit_pages')) unset($own['websitegegevens']);
        if (!\BlancoSectionLibrary::enabled() || !current_user_can(\BlancoSectionLibrary::CAPABILITY)) {
            unset($own['sjablonen']);
            $own['paginas']['note']='Het verwijderen van een strook verwijdert ook de inhoud daarvan wanneer je de pagina opslaat. Controleer de pagina voordat je bijwerkt.';
        }
        if (!Theme::config()['modules']['image_crops']) unset($own['afbeeldingen']);
        $guides=$own+$guides;
        if(current_user_can('edit_pages')) {
            $guides['herstellen']['steps'][]=['Algemene websitegegevens herstellen','Open Website-inhoud → Geschiedenis, vergelijk de vorige en nieuwe waarden en kies Deze wijziging terugdraaien. Alle velden uit die wijziging worden samen hersteld.'];
            $guides['herstellen']['note']='Herstel stopt als betrokken inhoud inmiddels opnieuw is aangepast of velden niet meer beschikbaar zijn. Herstel is zelf een nieuwe wijziging. De laatste 100 wijzigingen worden getoond; oudere geschiedenis blijft bewaard. Dit vervangt geen back-up.';
        }
        return $guides;
    }
    public static function links(array $links,string $guide): array {
        if ($guide==='websitegegevens' && current_user_can('edit_pages')) $links[]=['url'=>admin_url('admin.php?page='.WebsiteContent::SLUG),'title'=>'Open Website-inhoud'];
        if ($guide==='sjablonen' && \BlancoSectionLibrary::enabled() && current_user_can(\BlancoSectionLibrary::CAPABILITY)) $links[]=['url'=>admin_url('edit.php?post_type='.\BlancoSectionLibrary::TYPE),'title'=>'Open sjablonen'];
        if($guide==='herstellen' && current_user_can('edit_pages'))$links[]=['url'=>admin_url('admin.php?page='.ContentHistory::SLUG),'title'=>'Open wijzigingsgeschiedenis'];
        return $links;
    }
}
