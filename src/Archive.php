<?php
namespace Blanco;
use Timber\Timber;
use Components_Filter;
/** Trusted code config owns query definitions, templates and limits, never the request. */
final class Archive {
    public function __construct() {
        add_action('wp_ajax_blanco_filter', [$this,'ajax']);
        add_action('wp_ajax_nopriv_blanco_filter', [$this,'ajax']);
    }
    private static function scalar($value): string { return is_scalar($value) ? sanitize_text_field((string)$value) : ''; }
    public static function current_key(): string {
        $key = self::scalar(wp_unslash($_GET['archive_key'] ?? ''));
        if (isset(Theme::config()['archives'][$key])) return $key;
        // Search changes WordPress's query flags, but must not change the overview scope on reload.
        $path=rtrim((string)wp_parse_url($_SERVER['REQUEST_URI']??'',PHP_URL_PATH),'/');
        foreach (array_keys(Theme::config()['archives']) as $candidate) {
            $base=rtrim((string)wp_parse_url(self::base($candidate),PHP_URL_PATH),'/');
            if ($base!=='' && $path===$base) return $candidate;
        }
        if (is_search()) return 'site';
        $type = is_post_type_archive() ? get_query_var('post_type') : (get_post_type() ?: 'post');
        return is_string($type) && isset(Theme::config()['archives'][$type]) ? $type : 'post';
    }
    public static function config(string $key): array {
        if ($key === 'site') return ['post_type'=>\BlancoSearch::types(), 'title'=>'Zoeken', 'per_page'=>12,'load'=>'more','search'=>true,'sort'=>true,'filters'=>[]];
        $config = apply_filters('blanco_archive_config', Theme::config()['archives'][$key] ?? null, $key);
        if (!$config) throw new \InvalidArgumentException('Onbekend overzicht.');
        foreach ((array)$config['post_type'] as $type) {
            $object = get_post_type_object($type);
            if (!$object || !$object->public || $type==='attachment') throw new \InvalidArgumentException('Dit berichttype heeft geen openbaar overzicht.');
        }
        return $config;
    }
    public static function base(string $key): string {
        if ($key==='site') return home_url('/');
        $config=self::config($key); $type=(array)$config['post_type'];
        if(!empty($config['page_path'])){
            $page=get_page_by_path($config['page_path']);
            if($page&&$page->post_status==='publish'&&$page->post_password==='')return get_permalink($page);
        }
        if ($type[0]==='post') { $page=(int)get_option('page_for_posts'); return $page ? get_permalink($page) : home_url('/'); }
        return get_post_type_archive_link($type[0]) ?: home_url('/');
    }
    public static function context(?string $key = null, ?array $input = null): array {
        $key ??= self::current_key(); $input ??= wp_unslash($_GET);
        $config=self::config($key); $filters=[];
        if (!wp_doing_ajax() && (is_category() || is_tax())) {
            $term=get_queried_object();
            if ($term instanceof \WP_Term && isset($config['filters'][$term->taxonomy]) && !isset($input[$term->taxonomy])) $input[$term->taxonomy]=[$term->slug];
        }
        $s=mb_substr(self::scalar($input['s']??''),0,200);
        if (empty($config['search'])) $s='';
        foreach ($config['filters'] as $field=>$definition) {
            $name=$definition['name']??$field;
            $definition['name']=$name;
            if (($definition['source']??'')==='taxonomy') {
                if (!taxonomy_exists($name)) continue;
                $definition['options']=Components_Filter::get_options_from_taxonomy($name);
            } elseif (isset($definition['acf_choices']) && function_exists('acf_get_field')) {
                $choices=acf_get_field($definition['acf_choices'])['choices']??[];
                $definition['options']=array_flip($choices);
            }
            $type=$definition['type']??'select';
            $raw=$input[$name]??'';
            if (in_array($type,['checkbox','multiselect'],true)) {
                $definition['value']=array_slice(array_values(array_filter(array_map([self::class,'scalar'],(array)$raw))),0,50);
            } elseif ($type==='range') {
                $definition['value']=['min'=>is_numeric($input['min_'.$name]??null)?(float)$input['min_'.$name]:null,'max'=>is_numeric($input['max_'.$name]??null)?(float)$input['max_'.$name]:null];
            } elseif ($type==='date_range') {
                $definition['value']=['from'=>self::scalar($input['from_'.$name]??''),'to'=>self::scalar($input['to_'.$name]??'')];
            } else { $definition['value']=self::scalar($raw); }
            $definition['url_sync']=['enabled'=>true,'mode'=>'query','base_url'=>self::base($key)];
            $filters[$field]=$definition;
        }
        $sort=self::scalar($input['sort']??($s!==''?'relevance':'date_desc'));
        if (!in_array($sort,['relevance','date_desc','date_asc','title_asc','title_desc'],true)) $sort='date_desc';
        $order=str_ends_with($sort,'_asc')?'ASC':'DESC';
        $orderby=str_starts_with($sort,'title')?'title':'date';
        $page=max(1,min(10000,absint($input['results_page']??$input['paged']??get_query_var('paged')?:1)));
        $args=array_merge(Components_Filter::build_query_from_filters($filters),[
            'post_type'=>$config['post_type'],'post_status'=>'publish','has_password'=>false,
            'posts_per_page'=>max(1,min(48,(int)$config['per_page'])),'paged'=>$page,
            'orderby'=>$config['orderby'] ?? [$orderby=>$order,'ID'=>$order],'s'=>$s,
            'blanco_site_search'=>$s!=='' && Theme::config()['modules']['search'],
        ]);
        // Full-text search still searches ACF, while explicit title/date sorting remains available.
        if ($s!=='' && $sort!=='relevance') $args['blanco_search_explicit_order']=true;
        $searchPending = $key==='site' && $s==='';
        $query = $searchPending ? new \WP_Query() : new \WP_Query($args);
        $counts=[];
        foreach ($filters as $field=>$definition) $counts[$field]=Components_Filter::get_option_counts($filters,$field,array_diff_key($args,array_flip(['tax_query','meta_query','date_query','paged','posts_per_page'])));
        $params=['archive_key'=>$key,'s'=>$s,'sort'=>$sort];
        foreach ($filters as $field=>$definition) {
            $name=$definition['name'];$type=$definition['type']??'select';
            if ($type==='range') { foreach(['min','max'] as $part) if($definition['value'][$part]!==null)$params[$part.'_'.$name]=$definition['value'][$part]; }
            elseif($type==='date_range') { foreach(['from','to'] as $part) if($definition['value'][$part]!=='')$params[$part.'_'.$name]=$definition['value'][$part]; }
            elseif($definition['value']!=='' && $definition['value']!==[]) $params[$name]=$definition['value'];
        }
        $next=$page<$query->max_num_pages ? add_query_arg(array_merge($params,['results_page'=>$page+1]),self::base($key)) : '';
        $previous=$page>1 ? add_query_arg(array_merge($params,['results_page'=>$page-1]),self::base($key)) : '';
        $website=WebsiteContent::data();
        $title=$key==='site' ? ($s!==''?'Zoeken: '.$s:'Zoeken') : $config['title'];
        foreach((array)($website['archiefteksten']??[]) as $intro)if(($intro['berichttype']??'')===$key&&trim((string)($intro['titel']??''))!==''){$title=$intro['titel'];break;}
        return [
            'website_content'=>$website,
            'archive_key'=>$key,'archive_config'=>$config,'archive_base'=>self::base($key),'ajax_enabled'=>Theme::config()['modules']['archive_filters'],
            'archive_title'=>$title,
            'filters'=>$filters,'filter_values'=>$input,'search_term'=>$s,'search_pending'=>$searchPending,'sort_value'=>$sort,
            'posts'=>$searchPending ? [] : Timber::get_posts($query),'total'=>$query->found_posts,'max_num_pages'=>$query->max_num_pages,
            'current_page'=>$page,'option_counts'=>$counts,'next_link'=>$next,'previous_link'=>$searchPending ? '' : $previous,
            'load_mode'=>$config['load'],
        ];
    }
    public function ajax(): void {
        check_ajax_referer('blanco_filter','nonce');
        try {
            $input=wp_unslash($_POST);
            $key=self::scalar($input['archive_key']??'');
            $context=self::context($key,$input);
            Timber::render('partials/archive-results.twig',$context);
        } catch (\InvalidArgumentException $error) {
            wp_die(esc_html($error->getMessage()), '', ['response'=>400]);
        }
        wp_die();
    }
}
