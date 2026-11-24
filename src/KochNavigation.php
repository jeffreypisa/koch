<?php
namespace Koch;
/** Project composition, backed by the existing WordPress menu and takeover controller. */
final class Navigation {
    private const ORDER=['onroerend-goed','familierecht','ondernemingsrecht','erfrecht'];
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
        foreach([get_post_thumbnail_id($page),get_field('koch_afbeelding',$id)] as $image){
            if($image&&get_post_type((int)$image)==='attachment'&&wp_attachment_is_image((int)$image))return (int)$image;
        }
        return 0;
    }
    public static function enabled(): bool {
        if(\Blanco\Navigation::settings()['mode']!=='takeover')return false;
        $page=get_page_by_path('rechtsgebieden');
        if(!$page||$page->post_status!=='publish')return false;
        foreach(self::items() as $item)if(!(int)$item->menu_item_parent&&(int)$item->object_id===(int)$page->ID)return true;
        return false;
    }
    public function context(array $context): array {
        $context['koch_takeover']=self::enabled();
        if(!$context['koch_takeover'])return $context;
        $items=self::items();$root=get_page_by_path('rechtsgebieden');$parent=0;
        foreach($items as $item)if(!(int)$item->menu_item_parent&&(int)$item->object_id===(int)$root->ID)$parent=(int)$item->ID;
        $areas=[];
        foreach($items as $item){
            if((int)$item->menu_item_parent!==$parent||get_post_status($item->object_id)!=='publish')continue;
            $slug=(string)get_post_field('post_name',$item->object_id);
            if(!isset(self::ICONS[$slug]))continue;
            $children=[];
            foreach($items as $child)if((int)$child->menu_item_parent===(int)$item->ID){
                if($child->type==='post_type'&&get_post_status($child->object_id)!=='publish')continue;
                $children[]=['title'=>$child->title,'url'=>$child->url,'target'=>$child->target];
            }
            $areas[$slug]=['slug'=>$slug,'title'=>$item->title,'url'=>$item->url,'children'=>$children,'icon_width'=>self::ICONS[$slug][0],'icon_height'=>self::ICONS[$slug][1]];
        }
        $context['koch_menu_areas']=[];
        foreach(self::ORDER as $slug)if(isset($areas[$slug]))$context['koch_menu_areas'][]=$areas[$slug];
        $context['koch_menu_root_id']=(int)$root->ID;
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
        $context['koch_menu_overview']=get_permalink($root);
        $context['koch_menu_preview']=get_field('koch_afbeelding',(int)get_option('page_on_front'));
        return $context;
    }
}
