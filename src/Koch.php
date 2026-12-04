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
        add_filter('acf/prepare_field/key=field_koch_form_afbeelding', '__return_false');
        add_filter('acf/prepare_field/key=field_koch_feature_gebied', '__return_false');
        add_filter('acf/validate_value/key=field_koch_home_hero_wisselinterval', static function ($valid, $value) {
            if ($valid === true && $value !== '' && !self::homeHeroInterval($value)) {
                return 'Vul een heel aantal seconden tussen 3 en 30 in.';
            }
            return $valid;
        }, 10, 2);
        add_action('admin_init', static function (): void {
            foreach (['page', 'koch_kennis', 'koch_team'] as $type) remove_post_type_support($type, 'editor');
        });
        add_filter('blanco_needs_slider', static function (bool $needed): bool {
            return $needed || (is_front_page() && is_page() && !post_password_required()
                && !\Blanco\Sections::design('hero')['hidden']
                && count(self::homeHeroImages(get_queried_object_id())) > 1);
        });
        add_filter('blanco_section_context',function($context,$row){
            $context['koch_review']=($row['acf_fc_layout']??'')==='koch_quote'&&empty($row['link']['url'])&&str_contains((string)($row['bron']??''),'Google review');
            if ($context['koch_review'] || ($row['acf_fc_layout']??'') === 'koch_review') {
                $context['koch_reviews'] = self::reviews($row);
                $context['koch_review_id'] = wp_unique_id('koch-review-');
            }
            $context['koch_short_cta']=($row['acf_fc_layout']??'')==='koch_banner'&&untrailingslashit((string)($row['link']['url']??''))===untrailingslashit(home_url('/rechtsgebieden/'));
            if(($row['acf_fc_layout']??'')==='tekst_beeld'){
                $context['koch_area_page']=is_page(array_keys(self::palette()));
                $target=url_to_postid($row['link']['url']??'');
                $illustratedTopics=[
                    'onroerend-goed'=>['woning-kopen'=>true,'hypotheek'=>false,'appartement'=>true,'erfpacht'=>false,'verdeling-woning'=>true],
                    'ondernemingsrecht'=>['bedrijf-oprichten'=>true,'aandelen-overdragen'=>false,'samenwerken'=>true,'bedrijfsopvolging'=>false],
                ];
                $placement=$illustratedTopics[self::area($target)][get_post_field('post_name',$target)]??null;
                $context['is_illustration']=$placement!==null || (
                    $context['koch_area_page'] && get_post_mime_type((int) ($row['afbeelding'] ?? 0)) === 'image/svg+xml'
                );
                $context['image_first']=$placement===true;
            }
            if (($row['acf_fc_layout'] ?? '') === 'koch_uitgelicht') {
                $context['koch_areas'] = self::areas(inMenuOrder: true);
                $context['featured_area'] = $context['koch_areas'][0] ?? null;
            }
            if(($row['acf_fc_layout']??'')==='koch_formulier'){
                $website = $context['website_content'];
                $context['koch_form_image'] = array_key_exists('offertekaart', $website)
                    ? $website['offertekaart']
                    : (Pages::form()[0]['afbeelding'] ?? 0);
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
        if (get_post_type($id) === 'page' && get_post_field('post_name', $id) === 'verklaring-erfrecht') return 'erfrecht';
        if(get_post_type($id)==='koch_kennis'){
            $terms=get_the_terms($id,'rechtsgebied');if(is_array($terms)&&isset(self::palette()[$terms[0]->slug]))return $terms[0]->slug;
        }
        return 'algemeen';
    }
    private static function palette(): array {return ['familierecht'=>'Familierecht','onroerend-goed'=>'Onroerend goed','erfrecht'=>'Erfrecht','ondernemingsrecht'=>'Ondernemingsrecht'];}
    public static function areas(bool $inMenuOrder = false): array {
        $items=[];
        $menuAreas = Navigation::areaMenus();
        $slugs = array_keys($inMenuOrder && $menuAreas ? $menuAreas : self::palette());
        foreach($slugs as $slug){$page=get_page_by_path('rechtsgebieden/'.$slug);if(!$page||$page->post_status!=='publish'||$page->post_password!=='')continue;
            $icons=['familierecht'=>['images/menu/familierecht.svg',29.7623,26.6853],'onroerend-goed'=>['images/figma/1-2856-imgPhHouseThin.svg',49,48],'erfrecht'=>['images/menu/erfrecht.svg',33.9267,33],'ondernemingsrecht'=>['images/menu/ondernemingsrecht.svg',29.7223,29.7223]];
            $items[]=['id'=>$page->ID,'icon'=>$icons[$slug][0],'icon_width'=>$icons[$slug][1],'icon_height'=>$icons[$slug][2],'slug'=>$slug,'title'=>get_the_title($page),'url'=>get_permalink($page),'intro'=>(string)get_field('koch_intro',$page->ID),'image'=>get_post_thumbnail_id($page),'children'=>$menuAreas[$slug]['children']??[]];
        }
        return $items;
    }
    public function context(array $context): array {
        $id=get_queried_object_id();
        $context['koch_areas']=self::areas();$context['koch_home']=is_front_page();
        $context['koch_hero']=is_singular()?['label'=>get_field('koch_label',$id),'title'=>get_field('koch_titel',$id),'intro'=>get_field('koch_intro',$id),'image'=>get_post_thumbnail_id($id),'link'=>get_field('koch_link',$id)]:[];
        if ($context['koch_home'] && is_page() && !post_password_required()) {
            $context['koch_hero_images'] = self::homeHeroImages($id);
            $context['koch_hero_interval'] = (self::homeHeroInterval(get_field('koch_hero_wisselinterval', $id)) ?: 5) * 1000;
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

    private static function homeHeroInterval($value): int {
        return (int) filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 3, 'max_range' => 30]]);
    }
}
