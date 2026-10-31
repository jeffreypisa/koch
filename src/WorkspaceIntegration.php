<?php
namespace Blanco;

/** Theme-specific help belongs here; the dashboard remains a separate plugin. */
final class WorkspaceIntegration {
    public function __construct() {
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
