<?php
namespace Blanco;
use Timber\Timber;
final class Content {
    public function __construct() {
        add_filter('timber/twig',static function($twig){
            foreach(['collection'=>[self::class,'collection'],'breadcrumbs'=>[self::class,'breadcrumbs'],'share_links'=>[self::class,'share_links']] as $name=>$method)
                $twig->addFunction(new \Twig\TwigFunction($name,$method));
            return $twig;
        });
        add_filter('timber/context',static function($context){
            $context['show_breadcrumbs']=Theme::config()['breadcrumbs'];
            if(is_singular()&&!post_password_required()){
                $id=get_queried_object_id();$settings=Theme::config()['single'][get_post_type($id)]??[];
                $context['single_meta']=self::metadata($id,$settings);
                $context['related_items']=self::related($id,(int)($settings['related']??0));
            }
            return $context;
        });
        add_filter('wp_nav_menu_objects',static function($items){
            if(!is_singular()||is_page())return $items;
            $type=get_post_type();$archive=get_post_type_archive_link($type);
            if($type==='post')$archive=get_permalink((int)get_option('page_for_posts'));
            foreach($items as $item)if($archive&&untrailingslashit($item->url)===untrailingslashit($archive)){
                $item->classes[]='current-menu-ancestor';$item->current_item_ancestor=true;
                $parent=(int)$item->menu_item_parent;$seen=[];
                while($parent&&!isset($seen[$parent])){ $seen[$parent]=true;$next=0;foreach($items as $ancestor)if((int)$ancestor->ID===$parent){$ancestor->classes[]='current-menu-ancestor';$ancestor->current_item_ancestor=true;$next=(int)$ancestor->menu_item_parent;break;}$parent=$next; }
            }
            return $items;
        });
    }
    public static function types(): array {return get_post_types(['public'=>true,'publicly_queryable'=>true],'objects');}
    public static function collection(array $row): array {
        static $cache=[]; $key=md5(wp_json_encode($row)); if(isset($cache[$key]))return $cache[$key];
        $type=(string)($row['berichttype']??'post');
        if(!isset(self::types()[$type])||$type==='attachment')return [];
        $args=['post_type'=>$type,'post_status'=>'publish','has_password'=>false,'posts_per_page'=>max(1,min(100,(int)($row['aantal']??3))),'ignore_sticky_posts'=>true,'no_found_rows'=>true];
        $sort=$row['sortering']??'date_desc';
        $orders=['date_desc'=>['date'=>'DESC','ID'=>'DESC'],'date_asc'=>['date'=>'ASC','ID'=>'ASC'],'title_asc'=>['title'=>'ASC','ID'=>'ASC']];
        $args['orderby']=$orders[$sort]??$orders['date_desc'];
        if(($row['selectie']??'auto')==='manual'){
            $ids=array_values(array_unique(array_filter(array_map('absint',(array)($row['geselecteerd']??[])))));
            if(!$ids)return [];
            $args['post__in']=$ids;$args['orderby']='post__in';$args['posts_per_page']=count($ids);
        }
        $tax=$row['taxonomie']??'';
        if($tax&&(!is_object_in_taxonomy($type,$tax)||!get_taxonomy($tax)->public))return [];
        if($tax&&is_object_in_taxonomy($type,$tax)&&get_taxonomy($tax)->public&&!empty($row['termen']))$args['tax_query']=[['taxonomy'=>$tax,'field'=>'term_id','terms'=>array_map('absint',(array)$row['termen'])]];
        return $cache[$key]=array_map([self::class,'card'],get_posts($args));
    }
    public static function card($post): array {
        $text = $post->post_excerpt ?: strip_shortcodes($post->post_content);
        if (!$text && function_exists('get_field')) {
            $sections = get_field('stroken', $post->ID);
            if (($sections[0]['acf_fc_layout'] ?? '') === 'tekst') $text = strip_shortcodes($sections[0]['tekst'] ?? '');
        }
        return ['titel'=>get_the_title($post),'tekst'=>wpautop(esc_html(wp_trim_words(wp_strip_all_tags($text),24))),'afbeelding'=>get_post_thumbnail_id($post),'link'=>['url'=>get_permalink($post),'title'=>'Lees verder','target'=>''],'ID'=>$post->ID];
    }
    /** Same-taxonomy matches first, then recent posts, without duplicates. */
    public static function related(int $id,int $count): array {
        $post=get_post($id);$count=max(0,min(12,$count));
        if(!$count||!$post||post_password_required($post)||!is_post_type_viewable($post->post_type))return [];
        $args=['post_type'=>$post->post_type,'post_status'=>'publish','has_password'=>false,'posts_per_page'=>$count,'post__not_in'=>[$id],'ignore_sticky_posts'=>true,'orderby'=>['date'=>'DESC','ID'=>'DESC']];
        $filtered=$args;
        foreach(get_object_taxonomies($post->post_type,'objects') as $tax){
            if(!$tax->public||$tax->name==='post_format')continue;
            $terms=wp_get_post_terms($id,$tax->name,['fields'=>'ids']);
            if(!is_wp_error($terms)&&$terms){$filtered['tax_query']=[['taxonomy'=>$tax->name,'field'=>'term_id','terms'=>$terms]];break;}
        }
        $posts=get_posts($filtered);
        if(count($posts)<$count&&isset($filtered['tax_query'])){
            $args['posts_per_page']=$count-count($posts);$args['post__not_in']=array_merge([$id],wp_list_pluck($posts,'ID'));
            $posts=array_merge($posts,get_posts($args));
        }
        return array_map([self::class,'card'],$posts);
    }
    public static function metadata(int $id,array $settings): array {
        $post=get_post($id);if(!$post||post_password_required($post)||!$settings)return [];
        $details=[];$groups=[];
        if(!empty($settings['author'])&&trim((string)get_the_author_meta('display_name',(int)$post->post_author))!=='')$details[]=['kind'=>'author','label'=>'Door','value'=>get_the_author_meta('display_name',(int)$post->post_author),'icon'=>'user-pen'];
        foreach(['published'=>['date','Gepubliceerd','calendar-days'],'modified'=>['modified','Bijgewerkt','clock-rotate-left']] as $key=>[$field,$label,$icon]){
            $date=get_post_datetime($post,$field);
            if(!empty($settings[$key])&&$date)$details[]=['kind'=>$key,'label'=>$label,'value'=>wp_date(get_option('date_format'),$date->getTimestamp()),'datetime'=>$date->format(DATE_W3C),'icon'=>$icon];
        }
        if(!empty($settings['reading_time'])){
            // ACF text follows the same schema-approved extraction as site search.
            $text=$post->post_content;
            if(class_exists('BlancoSearch'))$text.=' '.get_post_meta($id,\BlancoSearch::META,true);
            preg_match_all('/[\p{L}\p{N}]+(?:[’\x{0027}-][\p{L}\p{N}]+)*/u',html_entity_decode(wp_strip_all_tags(strip_shortcodes($text)),ENT_QUOTES|ENT_HTML5,'UTF-8'),$words);
            if(count($words[0]))$details[]=['kind'=>'reading_time','label'=>'Leestijd','value'=>max(1,(int)ceil(count($words[0])/200)).' min','icon'=>'book-open'];
        }
        foreach((array)($settings['taxonomies']??[]) as $tax){
            if(!is_object_in_taxonomy($post->post_type,$tax)||!get_taxonomy($tax)->public)continue;
            $terms=get_the_terms($id,$tax);if(!$terms||is_wp_error($terms))continue;
            $items=[];foreach($terms as $term){
                $url=get_term_link($term);
                foreach((Theme::config()['archives'][$post->post_type]['filters']??[]) as $name=>$filter){
                    if(($filter['source']??'taxonomy')==='taxonomy'&&($filter['taxonomy']??$name)===$tax){
                        $archive=$post->post_type==='post'?get_permalink((int)get_option('page_for_posts')):get_post_type_archive_link($post->post_type);
                        if($archive)$url=add_query_arg([$name=>[$term->slug]],$archive);break;
                    }
                }
if(!is_wp_error($url))$items[]=['name'=>$term->name,'url'=>$url];}
            if($items)$groups[]=['label'=>get_taxonomy($tax)->label,'items'=>$items];
        }
        return ['details'=>$details,'groups'=>$groups];
    }
    public static function share_links(int $id,array $channels=['linkedin','whatsapp','email']): array {
        $post=get_post($id);if(!$post||$post->post_status!=='publish'||$post->post_password!==''||!is_post_type_viewable($post->post_type))return [];
        $url=rawurlencode(get_permalink($id));$title=rawurlencode(get_the_title($id));
        $links=['linkedin'=>['title'=>'LinkedIn','url'=>'https://www.linkedin.com/sharing/share-offsite/?url='.$url], 'facebook'=>['title'=>'Facebook','url'=>'https://www.facebook.com/sharer/sharer.php?u='.$url], 'whatsapp'=>['title'=>'WhatsApp','url'=>'https://wa.me/?text='.$title.'%20'.$url], 'email'=>['title'=>'E-mail','url'=>'mailto:?subject='.$title.'&body='.$url]];
        return array_values(array_intersect_key($links,array_fill_keys(array_intersect($channels,array_keys($links)),true)));
    }
    /** WordPress hierarchy, post archive and current route; no private ancestor titles. */
    public static function breadcrumbs(): string {
        if(is_front_page())return '';
        $crumbs=[['url'=>home_url('/'),'title'=>'Home']];
        $posts=(int)get_option('page_for_posts');
        if(is_home())$crumbs[]=['title'=>$posts?get_the_title($posts):'Berichten'];
        elseif(is_search())$crumbs[]=['title'=>'Zoeken'];
        elseif(is_404())$crumbs[]=['title'=>'Pagina niet gevonden'];
        elseif(is_archive())$crumbs[]=['title'=>wp_strip_all_tags(get_the_archive_title())];
        elseif(is_singular()){
            $post=get_post();$type=get_post_type_object($post->post_type);
            if($post->post_type==='post'&&$posts)$crumbs[]=['title'=>get_the_title($posts),'url'=>get_permalink($posts)];
            elseif($type->has_archive)$crumbs[]=['title'=>$type->labels->name,'url'=>get_post_type_archive_link($type->name)];
            foreach(array_reverse(get_post_ancestors($post)) as $parent)if(get_post_status($parent)==='publish'&&!post_password_required($parent))$crumbs[]=['title'=>get_the_title($parent),'url'=>get_permalink($parent)];
            $crumbs[]=['title'=>get_the_title($post)];
        }
        return Timber::compile('partials/breadcrumbs.twig',['crumbs'=>$crumbs]);
    }
}
