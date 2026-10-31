<?php
namespace Blanco;
final class Fields {
    public function __construct() {
        add_filter('acf/load_field/name=stroken', static function ($field) {
            uasort($field['layouts'], static fn($a,$b)=>strnatcasecmp($a['label'],$b['label']));
            return $field;
        },20);
        add_filter('acf/load_field/type=tab',static function($field){$field['placement']='left';return $field;});
        add_filter('acf/fields/flexible_content/layout_title/name=stroken',static function($title){
            $text=get_sub_field('titel') ?: get_sub_field('lead');
            return '<strong>'.esc_html(wp_strip_all_tags($title)).'</strong>'.($text?' | '.esc_html(wp_strip_all_tags($text)):'');
        });
        add_filter('acf/json/save_paths',static fn($paths,$post)=>isset($post['post_type'])||isset($post['taxonomy']) ? [] : $paths,20,2);
        add_action('acf/input/admin_enqueue_scripts',static function(){
            $field=acf_get_field('field_blanco_stroken');
            $allowed=Theme::config()['sections'];
            if(Theme::config()['modules']['video']) $allowed[]='video';
            if(Theme::config()['modules']['templates']) $allowed[]='bibliotheek';
            $unavailable=array_values(array_diff(array_column($field['layouts'],'name'),$allowed));
            if(!$unavailable)return;
            wp_enqueue_script('blanco-section-availability',get_template_directory_uri().'/assets/js/admin/section-availability.js',['acf-input'],Theme::asset_version('assets/js/admin/section-availability.js'),true);
            wp_add_inline_script('blanco-section-availability','window.skeletorUnavailableSections = '.wp_json_encode($unavailable).';','before');
        });
    }
}
