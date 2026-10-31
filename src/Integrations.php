<?php
namespace Blanco;
final class Integrations {
    public function __construct(){
        foreach(['sgo_js_minify_exclude','sgo_javascript_combine_exclude'] as $hook)add_filter($hook,static fn($handles)=>array_values(array_unique(array_merge($handles,['blanco','blanco-archive','blanco-slider','blanco-gallery']))));
        add_filter('acf/load_field/key=field_blanco_archief_type',static function($field){$field['choices']=[];foreach(Content::types() as $type)if($type->name!=='attachment')$field['choices'][$type->name]=$type->labels->name;return $field;});
        add_filter('acf/load_field/key=field_blanco_collectie_berichttype',static function($field){$field['choices']=[];foreach(Content::types() as $type)if($type->name!=='attachment')$field['choices'][$type->name]=$type->labels->name;return $field;});
        add_filter('acf/load_field/key=field_blanco_collectie_taxonomie',static function($field){$field['choices']=[];foreach(get_taxonomies(['public'=>true],'objects') as $tax)$field['choices'][$tax->name]=$tax->label;return $field;});
        add_filter('acf/load_field/key=field_blanco_collectie_termen',static function($field){$field['choices']=[];foreach(get_taxonomies(['public'=>true],'objects') as $tax){$terms=get_terms(['taxonomy'=>$tax->name,'hide_empty'=>false,'number'=>500]);if(!is_wp_error($terms))foreach($terms as $term)$field['choices'][$term->term_id]=$tax->label.' — '.$term->name;}return $field;});
        add_filter('fluentform/rendering_field_data_button',static function($data){if(Theme::config()['modules']['forms']&&($data['attributes']['type']??'')==='submit')$data['attributes']['class']=trim(($data['attributes']['class']??'').' btn btn-primary');return $data;});
        add_filter('tiny_mce_before_init',static function($settings){$settings['block_formats']='Paragraaf=p;Kop 2=h2;Kop 3=h3;Kop 4=h4;Kop 5=h5;Kop 6=h6';return $settings;});
        add_action('wp_enqueue_scripts',static function(){
            foreach(Theme::config()['fonts'] as $i=>$font){
                $file=$font['file']??'';
                if(!str_starts_with($file,'fonts/')||str_contains($file,'..')||!str_ends_with($file,'.woff2')||!is_file(get_template_directory().'/'.$file))continue;
                $family=sanitize_text_field($font['family']??'');$weight=preg_replace('/[^0-9 ]/','',(string)($font['weight']??'400'));$style=($font['style']??'normal')==='italic'?'italic':'normal';
                wp_add_inline_style('blanco','@font-face{font-family:'.wp_json_encode($family).';src:url('.wp_json_encode(get_template_directory_uri().'/'.$file).') format("woff2");font-weight:'.$weight.';font-style:'.$style.';font-display:swap;}');
            }
        },20);
    }
}
