<?php
namespace Koch;
use Blanco\Sections;
use Blanco\Theme;
use Timber\Timber;

/** Project page compositions; all editable copy and media stay in WordPress. */
final class Pages {
    public static function isLocationPage(): bool {
        return is_page(['contact/utrecht', 'contact/maarssen']);
    }

    public function __construct(){
        add_action('wp_ajax_koch_faq_filter', [self::class, 'faqAjax']);
        add_action('wp_ajax_nopriv_koch_faq_filter', [self::class, 'faqAjax']);
        // The presentation chain must know the real FAQ surface before it merges strip spacing.
        add_filter('blanco_section_design',static function($design,$type){
            if($type==='accordion'&&!is_page('veelgestelde-vragen')&&Site::area(get_queried_object_id())!=='algemeen'){
                $design['background']='tertiary';
            }
            return $design;
        },10,2);
        add_filter('timber/context',[$this,'context'],45);
        add_filter('body_class',static function($classes){
            if (self::isLocationPage()) $classes[] = 'koch-location-page';
            foreach(['veelgestelde-vragen'=>'faq','contact'=>'contact','over-ons'=>'about'] as $slug=>$layout) {
                if(is_page($slug)) $classes[]='koch-'.$layout.'-page';
            }
            $area = Site::area(get_queried_object_id());
            if (is_page($area) && $area !== 'algemeen') $classes[]='koch-area-page';
            elseif (self::isTopicPage()) $classes[]='koch-topic-page';
            return $classes;
        });
        add_filter('blanco_section_context',static function($context,$row,$index){
            $id = get_queried_object_id();
            if ($row['acf_fc_layout'] === 'accordion' && is_page('veelgestelde-vragen') && get_post_status($id) === 'publish' && !get_post_field('post_password', $id)) {
                $source = self::faqSection($id);
                if ($source && $source['index'] === $index) {
                    $context['koch_faq'] = self::faqResults($row['items'], wp_unslash($_GET));
                    $context['koch_faq']['url'] = get_permalink($id);
                    $context['koch_faq']['search_icon'] = get_template_directory_uri().'/images/figma/koch-faq-search.svg';
                    $context['koch_faq']['ajax'] = Theme::config()['modules']['archive_filters'];
                }
            }
            $context['koch_topic_page']=self::isTopicPage();
            $context['koch_short_cta']=($row['acf_fc_layout']??'')==='koch_cta';
            $context['koch_location_page']=self::isLocationPage();
            return $context;
        },20,3);
    }

    private static function faqSection(int $pageId): array {
        foreach (Theme::sections($pageId) as $index => $row) {
            if (($row['acf_fc_layout'] ?? '') !== 'accordion') continue;
            $items = Sections::visible_items($row);
            if ($items) return ['index' => $index, 'items' => $items];
        }
        return [];
    }

    private static function faqSearchText(string $value): string {
        $text = html_entity_decode(wp_strip_all_tags($value), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        return mb_strtolower(remove_accents(trim(preg_replace('/\s+/u', ' ', $text) ?? $text)));
    }

    private static function faqResults(array $items, array $input): array {
        $query = $input['faq_vraag'] ?? '';
        $query = is_string($query) ? mb_substr(sanitize_text_field($query), 0, 200) : '';
        $area = $input['faq_rechtsgebied'] ?? '';
        $areas = array_column(Site::areas(), 'title', 'slug');
        $area = is_string($area) && isset($areas[$area]) ? $area : '';
        $needle = self::faqSearchText($query);
        $items = array_filter($items, static function ($item) use ($area, $needle) {
            if ($area !== '' && ($item['rechtsgebied'] ?? '') !== $area) return false;
            if ($needle === '') return true;
            $answer = preg_replace('/<\/?(?:p|div|li|br|h[1-6])\b[^>]*>/i', ' ', (string)($item['tekst'] ?? ''));
            return str_contains(self::faqSearchText(($item['titel'] ?? '').' '.$answer), $needle);
        });
        return ['items' => $items, 'query' => $query, 'area' => $area, 'areas' => $areas, 'count' => count($items)];
    }

    public static function faqAjax(): void {
        check_ajax_referer('blanco_filter', 'nonce');
        $page = get_page_by_path('veelgestelde-vragen');
        if (!Theme::config()['modules']['archive_filters'] || !$page || $page->post_status !== 'publish' || $page->post_password !== '') {
            wp_die('', '', ['response' => 404]);
        }
        $source = self::faqSection($page->ID);
        Timber::render('partials/koch-faq-results.twig', ['faq' => self::faqResults($source['items'] ?? [], wp_unslash($_POST))]);
        wp_die();
    }
    private static function isTopicPage(): bool {
        if (!is_page()) return false;
        $id = get_queried_object_id();
        $area = Site::area($id);
        return $area !== 'algemeen' && get_post_field('post_name', $id) !== $area;
    }

    private static function topicNavigation(\WP_Post $page, array $areas): array {
        $parentId = (int) $page->post_parent;
        $area = array_column($areas, null, 'id')[$parentId] ?? null;
        if (!$area || $page->post_status !== 'publish' || $page->post_password !== '') return [];

        $siblings = get_posts([
            'post_type' => 'page',
            'post_status' => 'publish',
            'post_parent' => $parentId,
            'has_password' => false,
            'posts_per_page' => -1,
            'orderby' => ['menu_order' => 'ASC', 'title' => 'ASC', 'ID' => 'ASC'],
            'suppress_filters' => false,
        ]);
        $topics = [];
        foreach ($siblings as $sibling) {
            $topics[$sibling->ID] = [
                'title' => get_the_title($sibling),
                'url' => get_permalink($sibling),
                'current' => $sibling->ID === $page->ID,
            ];
        }
        if (count($topics) < 2 || !isset($topics[$page->ID])) return [];

        $menuOrder = array_flip(array_column($area['children'], 'page_id'));
        $ordered = array_replace(array_intersect_key($menuOrder, $topics), $topics);
        return ['parent_url' => $area['url'], 'parent_title' => $area['title'], 'topics' => array_values($ordered)];
    }

    public function context(array $context): array {
        $context['koch_location_page']=self::isLocationPage();
        if (is_page() && get_queried_object() instanceof \WP_Post) {
            $context['koch_topic_navigation'] = self::topicNavigation(get_queried_object(), $context['koch_areas'] ?? []);
        }
        $type=is_page('ons-team')?'koch_team':(is_post_type_archive('koch_kennis')?'koch_kennis':'');
        if($type){
            foreach(\Blanco\WebsiteContent::data()['archiefteksten']??[] as $intro)if(($intro['berichttype']??'')===$type){
                $context['koch_archive_hero']=['title'=>$intro['titel'],'label'=>$intro['label']??'Koch Notarissen','intro'=>wp_strip_all_tags($intro['tekst']??''),'image'=>$intro['afbeelding']??0];break;
            }
            if($type==='koch_team'){
                $page=get_page_by_path('ons-team');
                $context['koch_archive_hero']=['title'=>get_the_title($page),'label'=>get_field('koch_label',$page->ID),'intro'=>get_field('koch_intro',$page->ID),'image'=>get_post_thumbnail_id($page)];
            }
            $context['koch_archive_bottom']=$type==='koch_kennis'?self::form():[];
        }
        return $context;
    }
    public static function form(): array {
        $home=(int)get_option('page_on_front');
        foreach(\Blanco\Theme::sections($home) as $row)if(($row['acf_fc_layout']??'')==='koch_formulier')return [$row];
        return [];
    }
}
