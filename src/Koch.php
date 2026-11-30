<?php
namespace Koch;
use Timber\Timber;
final class Site {
    public function __construct() {
        foreach (['wp_head', 'login_head', 'admin_head'] as $hook) {
            add_action($hook, [$this, 'favicon']);
        }
        // Preserve local mail suppression when the former site plugin is inactive.
        add_filter('pre_wp_mail', static fn($value) => wp_get_environment_type() === 'local' ? true : $value);
        add_filter('image_editor_output_format',static function($formats){$formats['image/png']='image/webp';return $formats;});
        add_filter('blanco_default_image_crop',static function(array $choice,int $id,string $ratio): array {
            if ($ratio==='koch-page-banner' && wp_basename((string)get_post_meta($id,'_wp_attached_file',true))==='koch-figma-over-ons.jpg') {
                return ['x'=>.5,'y'=>.675,'zoom'=>1];
            }
            return $choice;
        },10,3);
        add_filter('body_class',function($classes){$classes[]='koch';$classes[]='has-topbar';$classes[]='area-'.self::area(get_queried_object_id());return $classes;});
        add_filter('timber/context',[$this,'context'],30);
        add_action('admin_init', static function (): void {
            foreach (['page', 'koch_kennis', 'koch_team'] as $type) remove_post_type_support($type, 'editor');
        });
        add_filter('blanco_needs_slider', static function (bool $needed): bool {
            return $needed || (is_front_page() && is_page() && !post_password_required()
                && !\Blanco\Sections::design('hero')['hidden']
                && count(self::homeHeroImages(get_queried_object_id())) > 1);
        });
        add_filter('blanco_section_context',function($context,$row){
            $context['koch_areas']=self::areas();
            $context['koch_review']=($row['acf_fc_layout']??'')==='koch_quote'&&empty($row['link']['url'])&&str_contains((string)($row['bron']??''),'Google review');
            if ($context['koch_review'] || ($row['acf_fc_layout']??'') === 'koch_review') {
                $context['koch_reviews'] = self::reviews($row);
                $context['koch_review_id'] = wp_unique_id('koch-review-');
            }
            $context['koch_short_cta']=($row['acf_fc_layout']??'')==='koch_banner'&&untrailingslashit((string)($row['link']['url']??''))===untrailingslashit(home_url('/rechtsgebieden/'));
            $context['koch_mobile_areas']=$context['koch_areas'];
            $order=['onroerend-goed','familierecht','ondernemingsrecht','erfrecht'];
            usort($context['koch_mobile_areas'],static fn($a,$b)=>array_search($a['slug'],$order,true)<=>array_search($b['slug'],$order,true));
            if(($row['acf_fc_layout']??'')==='tekst_beeld'){
                $target=url_to_postid($row['link']['url']??'');
                $illustratedTopics=[
                    'onroerend-goed'=>['woning-kopen'=>true,'hypotheek'=>false,'appartement'=>true,'erfpacht'=>false,'verdeling-woning'=>true],
                    'ondernemingsrecht'=>['bedrijf-oprichten'=>true,'aandelen-overdragen'=>false,'samenwerken'=>true,'bedrijfsopvolging'=>false],
                ];
                $placement=$illustratedTopics[self::area($target)][get_post_field('post_name',$target)]??null;
                $context['is_illustration']=$placement!==null;
                $context['image_first']=$placement===true;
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
    public function favicon(): void {
        if (has_site_icon()) {
            return;
        }

        printf(
            "<link rel=\"icon\" type=\"image/svg+xml\" sizes=\"any\" href=\"%s\" />\n",
            esc_url(get_theme_file_uri('images/favicon.svg'))
        );
    }
    private static function reviews(array $row): array {
        [$name, $source] = array_pad(explode(' — ', (string) ($row['bron'] ?? ''), 2), 2, '');
        $reviews = array_merge(
            [['tekst' => $row['tekst'] ?? '', 'naam' => $name, 'bron' => $source]],
            (array) ($row['reviews'] ?? [])
        );

        return array_values(array_filter($reviews, static fn($review): bool =>
            is_array($review) && \Blanco\Sections::meaningful((string) ($review['tekst'] ?? ''))
        ));
    }
    public static function area(int $id): string {
        // Archive queries have no singular ID; never inherit the first result's color.
        if($id<1)return 'algemeen';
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
            $items[]=['icon'=>$icons[$slug][0],'icon_width'=>$icons[$slug][1],'icon_height'=>$icons[$slug][2],'slug'=>$slug,'title'=>get_the_title($page),'url'=>get_permalink($page),'intro'=>(string)get_field('koch_intro',$page->ID),'image'=>get_post_thumbnail_id($page),'children'=>array_map(static fn($p)=>['title'=>$p->post_title,'url'=>get_permalink($p)],$children)];
        }
        return $items;
    }
    public function context(array $context): array {
        $id=get_queried_object_id();
        $context['koch_areas']=self::areas();$context['koch_home']=is_front_page();
        $context['koch_hero']=is_singular()?['label'=>get_field('koch_label',$id),'title'=>get_field('koch_titel',$id),'intro'=>get_field('koch_intro',$id),'image'=>get_post_thumbnail_id($id),'link'=>get_field('koch_link',$id)]:[];
        if ($context['koch_home'] && is_page() && !post_password_required()) {
            $context['koch_hero_images'] = self::homeHeroImages($id);
        }
        $context['koch_area']=self::area($id);
        $context['koch_asset']=get_template_directory_uri().'/images/figma/';
        $context['koch_contact']=home_url('/contact/');$context['koch_about']=home_url('/over-ons/');
        $context['koch_footer_locations']=[];
        foreach(['contact/utrecht','contact/maarssen'] as $path){
            $location=get_page_by_path($path);
            if($location&&$location->post_status==='publish'&&$location->post_password==='')$context['koch_footer_locations'][]=['title'=>get_the_title($location),'url'=>get_permalink($location)];
        }
        $context['show_breadcrumbs']=false;
        return $context;
    }

    private static function homeHeroImages(int $id): array {
        $images = array_unique(array_map('absint', (array)get_field('koch_hero_fotos', $id)));
        return array_values(array_filter($images, static fn(int $image): bool =>
            wp_attachment_is_image($image) && (bool)wp_get_attachment_image_src($image, 'koch-hero')
        ));
    }
}
