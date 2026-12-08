<?php
namespace Koch;
/** Project composition, backed by the existing WordPress menu and takeover controller. */
final class Navigation {
    private const ICONS=['onroerend-goed'=>[29.719,29.253],'familierecht'=>[29.7623,26.6853],'ondernemingsrecht'=>[29.7223,29.7223],'erfrecht'=>[33.9267,33]];
    public function __construct(){
        add_filter('timber/context',[$this,'context'],40);
        add_filter('body_class',static function($classes){if(self::enabled())$classes[]='koch-has-takeover';return $classes;});
    }
    private static function items(): array {
        $locations=get_nav_menu_locations();
        return !empty($locations['primary']) ? (wp_get_nav_menu_items($locations['primary']) ?: []) : [];
    }
    private static function aboutImage(int $id): int {
        $page=get_post($id);
        if(!$page||$page->post_status!=='publish'||$page->post_password!=='')return 0;
        $image = (int) get_post_thumbnail_id($page);
        return wp_attachment_is_image($image) ? $image : 0;
    }
    public static function enabled(): bool {
        return \Blanco\Navigation::settings()['mode']==='takeover' && self::areaRoot(self::items()) !== null;
    }

    private static function areaRoot(array $items): ?\WP_Post {
        $page = get_page_by_path('rechtsgebieden');
        if (!$page || $page->post_status !== 'publish' || $page->post_password !== '') return null;
        foreach ($items as $item) {
            if (!(int) $item->menu_item_parent && $item->type === 'post_type' && $item->object === 'page'
                && (int) $item->object_id === $page->ID) return $item;
        }
        return null;
    }

    private static function links(array $items, int $parent): array {
        $links = [];
        foreach ($items as $item) {
            if ((int) $item->menu_item_parent !== $parent || !esc_url_raw($item->url)) continue;
            if ($item->type === 'post_type') {
                $post = get_post((int) $item->object_id);
                if (!$post || !is_post_publicly_viewable($post) || $post->post_password !== '') continue;
            }
            $links[] = [
                'title'=>$item->title, 'url'=>$item->url, 'target'=>$item->target,
                'page_id'=>$item->type === 'post_type' && $item->object === 'page' ? (int) $item->object_id : 0,
            ];
        }
        return $links;
    }

    /** The takeover and the featured section use the same menu labels, order and links. */
    public static function areaMenus(): array {
        $items = self::items();
        $root = self::areaRoot($items);
        if (!$root) return [];

        $areas = [];
        foreach ($items as $item) {
            if ((int) $item->menu_item_parent !== (int) $root->ID || $item->type !== 'post_type' || $item->object !== 'page') continue;
            $page = get_post((int) $item->object_id);
            if (!$page || $page->post_status !== 'publish' || $page->post_password !== '' || !isset(self::ICONS[$page->post_name])) continue;
            $slug = $page->post_name;
            $areas[$slug] = [
                'slug'=>$slug, 'title'=>$item->title, 'url'=>$item->url,
                'children'=>self::links($items, (int) $item->ID),
                'icon_width'=>self::ICONS[$slug][0], 'icon_height'=>self::ICONS[$slug][1],
            ];
        }
        return $areas;
    }

    public function context(array $context): array {
        $topbar_menu_id = get_nav_menu_locations()['topbar'] ?? 0;
        if ($topbar_menu_id) {
            $topbar_items = wp_get_nav_menu_items($topbar_menu_id) ?: [];
            $context['header_dossier_link'] = self::links($topbar_items, 0)[0] ?? null;
        } else {
            $url = \Blanco\Navigation::settings()['dossier_url'] ?? '';
            $context['header_dossier_link'] = $url ? ['url'=>$url, 'title'=>null, 'target'=>''] : null;
        }
        $context['koch_takeover']=self::enabled();
        if(!$context['koch_takeover'])return $context;
        $items = self::items();
        $root = self::areaRoot($items);
        $context['koch_menu_areas'] = array_values(self::areaMenus());
        $context['koch_menu_root_id']=(int)$root->object_id;
        $about=get_page_by_path('over-ons');
        if($about&&$about->post_status==='publish')foreach($items as $item){
            if((int)$item->menu_item_parent||(int)$item->object_id!==(int)$about->ID)continue;
            $children=[];
            foreach($items as $child)if((int)$child->menu_item_parent===(int)$item->ID){
                if($child->type==='post_type'&&get_post_status($child->object_id)!=='publish')continue;
                $children[]=['title'=>$child->title,'url'=>$child->url,'target'=>$child->target,'image'=>$child->type==='post_type'?self::aboutImage((int)$child->object_id):0];
            }
            $contact=get_page_by_path('contact');
            if($contact&&$contact->post_status==='publish'&&!in_array(get_permalink($contact),array_column($children,'url'),true))$children[]=['title'=>'Contactgegevens','url'=>get_permalink($contact),'target'=>'','image'=>self::aboutImage((int)$contact->ID)];
            $image=self::aboutImage((int)$about->ID);
            $context['koch_menu_about']=['id'=>(int)$about->ID,'url'=>get_permalink($about),'children'=>$children,'image'=>$image,
                'images'=>array_unique(array_filter(array_merge([$image],array_column($children,'image'))))];
            break;
        }
        $context['koch_menu_overview']=$root->url;
        $context['koch_menu_preview']=get_post_thumbnail_id((int)get_option('page_on_front'));
        $context['koch_menu_knowledge_url']=get_post_type_archive_link('koch_kennis');
        foreach (\Blanco\WebsiteContent::data()['archiefteksten'] ?? [] as $intro) {
            $image = (int) ($intro['afbeelding'] ?? 0);
            if (($intro['berichttype'] ?? '') === 'koch_kennis' && wp_attachment_is_image($image)) {
                $context['koch_menu_knowledge_image'] = $image;
                break;
            }
        }
        return $context;
    }
}
