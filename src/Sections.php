<?php
namespace Blanco;
use Timber\Timber;
/** One presentation contract for normal strips, hero, article and linked compositions. */
final class Sections {
    public function __construct() {
        add_filter('timber/twig',static function($twig){
            foreach(['section_attributes'=>'attributes','section_rows'=>'prepare','section_design'=>'design','collection_columns'=>'columns'] as $name=>$method)$twig->addFunction(new \Twig\TwigFunction($name,[self::class,$method]));
            return $twig;
        });
        add_filter('timber/context',static function($context){$context['hero_design']=self::design('hero');return $context;});
    }
    /** Only explicit inherit markers inherit; false, zero and empty selections survive. */
    public static function inherit(array $defaults,array $overrides): array {
        foreach($overrides as $key=>$value){
            if(in_array($value,['inherit','theme'],true))continue;
            $defaults[$key]=is_array($value)&&is_array($defaults[$key]??null)&&!array_is_list($value) ? self::inherit($defaults[$key],$value) : $value;
        }
        return $defaults;
    }
    public static function design(string $type,array $overrides=[]): array {
        $config=Theme::config()['presentation'];
        $value=self::inherit($config['defaults'],$type==='hero'?$config['hero']:($config['types'][$type]??[]));
        $value=self::inherit($value,$overrides);
        $value=apply_filters('blanco_section_design',$value,$type);
        $surfaces=['body','tertiary','primary','secondary','success','danger','warning','info','light','dark','white'];
        $page=in_array($config['page_surface'],$surfaces,true)?$config['page_surface']:'body';
        $background=$value['background']??'transparent';
        if(!in_array($background,array_merge($surfaces,['transparent']),true))$background='transparent';
        $value['background']=$background;
        $value['surface']=$background==='transparent'?$page:$background;
        $value['interrupted']=!empty($value['background_media'])||!empty($value['overlay']);
        $value['gap_pixels']=['compact'=>16,'standard'=>24,'roomy'=>40][$value['gap']??'standard']??24;
        $value['columns']=max(1,min(6,(int)($value['columns']??3)));
        if(!in_array($value['card_surface']??'',array_merge($surfaces,['auto','transparent']),true))$value['card_surface']='auto';
        return $value;
    }
    public static function attributes(array $design): string {
        $html='data-section-surface="'.esc_attr($design['surface']).'" data-section-background="'.esc_attr($design['background']).'"';
        if($design['interrupted'])$html.=' data-section-background-media';
        if(!$design['spacing'])$html.=' data-section-spacing="none"';
        return $html.' style="--collection-gap:'.(int)$design['gap_pixels'].'px"';
    }
    public static function columns($items,int $columns=3): int {
        $count=is_countable($items)?count($items):0;
        // A deliberate pair fills its row; an incomplete last row in a larger set does not stretch.
        return $count===2&&$columns===3?2:max(1,min(6,$columns));
    }
    public static function meaningful(string $html): bool {
        return trim(html_entity_decode(wp_strip_all_tags($html),ENT_QUOTES|ENT_HTML5,'UTF-8')," \t\n\r\0\x0B\xc2\xa0")!=='' || preg_match('/<(?:img|iframe|video|audio|table)\b/i',$html)===1;
    }
    public static function visible_items(array $row): array {
        return array_values(array_filter((array)($row['items'] ?? []), static fn($item) =>
            is_array($item) && self::meaningful(
                Components::image($item['afbeelding'] ?? null).
                Components::button($item['link'] ?? null).
                (string)($item['titel'] ?? '').
                (string)($item['tekst'] ?? '')
            )
        ));
    }
    public static function prepare($rows): array {
        if(!is_array($rows))return [];
        $out=[];$website=WebsiteContent::data();
        foreach($rows as $index=>$row){
            if(!is_array($row))continue;
            $type=$row['acf_fc_layout']??'';
            if(!is_string($type)||!preg_match('/^[a-z0-9_]+$/D',$type)||!is_file(get_template_directory().'/views/sections/'.$type.'.twig'))continue;
            $design=self::design($type,(array)($row['_design']??[]));
            $row['design']=$design;
            if($type==='collectie'){
                $row['items']=Content::collection($row);
                if(!$row['items']&&($row['leeg']??'hide')!=='message')continue;
            }
            if(in_array($type,['kaarten','accordion'],true)){
                $row['items']=self::visible_items($row);
                if(!$row['items'])continue;
            }
            if($type==='galerij'){
                $row['afbeeldingen']=array_values(array_filter((array)($row['afbeeldingen']??[]),static fn($id)=>wp_attachment_is_image($id)));
                if(!$row['afbeeldingen'])continue;
            }
            if($type==='video'&&(!Theme::config()['modules']['video']||!Modules::embed_url((string)($row['url']??''))))continue;
            $context=['section'=>$row,'website_content'=>$website,'modules'=>Theme::config()['modules'],'card_surface'=>$design['card_surface']];
            $html=Timber::compile('sections/'.$type.'.twig',apply_filters('blanco_section_context',$context,$row,$index));
            if(!self::meaningful($html))continue;
            $out[]=['acf_fc_layout'=>$type,'anker'=>sanitize_title($row['anker']??''),'design'=>$design,'html'=>$html];
        }
        return $out;
    }
}
