<?php
namespace Koch;
use Timber\Timber;
final class Site {
    public function __construct() {
        add_filter('image_editor_output_format',static function($formats){$formats['image/png']='image/webp';return $formats;});
        add_filter('body_class',function($classes){$classes[]='koch';$classes[]='has-topbar';$classes[]='area-'.self::area(get_queried_object_id());return $classes;});
        add_filter('timber/context',[$this,'context'],30);
        add_filter('blanco_section_context',function($context,$row){
            $context['koch_areas']=self::areas();
            if(($row['acf_fc_layout']??'')==='tekst_beeld'){
                $target=url_to_postid($row['link']['url']??'');
                $context['is_illustration']=self::area($target)==='onroerend-goed' && in_array(get_post_field('post_name',$target),['woning-kopen','hypotheek','appartement','erfpacht','verdeling-woning'],true);
                $context['image_first']=self::area($target)==='onroerend-goed'&&in_array(get_post_field('post_name',$target),['woning-kopen','appartement','verdeling-woning'],true);
            }
            if(($row['acf_fc_layout']??'')==='koch_uitgelicht'){foreach(self::areas() as $area){if(url_to_postid($area['url'])===(int)($row['gebied']??0))$context['featured_area']=$area;}}
            if(($row['acf_fc_layout']??'')==='koch_formulier'){
                // Assets inspect Sections before wp_head. Reuse those exact form instances
                // when the visible rows render, so Fluent Forms binds the correct IDs.
                static $form_queue=[];
                $id=absint($row['formulier']??0);
                $context['form_html']='';
                if(function_exists('wpFluentForm')&&$id){
                    if(!doing_action('wp_enqueue_scripts')&&!empty($form_queue[$id]))$context['form_html']=array_shift($form_queue[$id]);
                    else {
                        $context['form_html']=do_shortcode('[fluentform id="'.$id.'"]');
                        if(doing_action('wp_enqueue_scripts'))$form_queue[$id][]=$context['form_html'];
                    }
                }
            }
            return $context;
        },10,2);
    }
    public static function area(int $id): string {
        foreach(array_merge([$id],get_post_ancestors($id)) as $parent){$slug=get_post_field('post_name',$parent);if(in_array($slug,array_keys(self::palette()),true))return $slug;}
        if(get_post_type($id)==='koch_kennis'){
            $terms=get_the_terms($id,'rechtsgebied');if(is_array($terms)&&isset(self::palette()[$terms[0]->slug]))return $terms[0]->slug;
        }
        return 'algemeen';
    }
    private static function palette(): array {return ['familierecht'=>'Familierecht','onroerend-goed'=>'Onroerend goed','erfrecht'=>'Erfrecht','ondernemingsrecht'=>'Ondernemingsrecht'];}
    public static function areas(): array {
        $items=[];
        foreach(self::palette() as $slug=>$title){$page=get_page_by_path('rechtsgebieden/'.$slug);if(!$page||$page->post_status!=='publish'||$page->post_password!=='')continue;
            $children=get_posts(['post_type'=>'page','post_parent'=>$page->ID,'post_status'=>'publish','has_password'=>false,'orderby'=>'menu_order','order'=>'ASC','numberposts'=>20]);
            $icons=['familierecht'=>['images/menu/familierecht.svg',29.7623,26.6853],'onroerend-goed'=>['images/figma/1-2856-imgPhHouseThin.svg',49,48],'erfrecht'=>['images/menu/erfrecht.svg',33.9267,33],'ondernemingsrecht'=>['images/menu/ondernemingsrecht.svg',29.7223,29.7223]];
            $items[]=['icon'=>$icons[$slug][0],'icon_width'=>$icons[$slug][1],'icon_height'=>$icons[$slug][2],'slug'=>$slug,'title'=>get_the_title($page),'url'=>get_permalink($page),'intro'=>(string)get_field('koch_intro',$page->ID),'image'=>get_field('koch_afbeelding',$page->ID),'children'=>array_map(static fn($p)=>['title'=>$p->post_title,'url'=>get_permalink($p)],$children)];
        }
        return $items;
    }
    public function context(array $context): array {
        $id=get_queried_object_id();
        $context['koch_areas']=self::areas();$context['koch_home']=is_front_page();
        $context['koch_hero']=is_singular()?['label'=>get_field('koch_label',$id),'intro'=>get_field('koch_intro',$id),'image'=>get_field('koch_afbeelding',$id),'link'=>get_field('koch_link',$id)]:[];
        $context['koch_area']=self::area($id);
        $context['koch_asset']=get_template_directory_uri().'/images/figma/';
        $context['koch_contact']=home_url('/contact/');$context['koch_about']=home_url('/over-ons/');
        $context['show_breadcrumbs']=false;
        return $context;
    }
}
