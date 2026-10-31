<?php

/** Search public site content, including schema-approved ACF text, without exposing raw metadata. */
final class BlancoSearch {
    public const META = '_blanco_search_text';
    public function __construct() {
        add_action('acf/save_post', [self::class, 'index'], 40);
        add_action('save_post', [self::class, 'index'], 40);
        add_filter('posts_search', [self::class, 'search'], 30, 2);
        add_filter('posts_orderby', [self::class, 'order'], 30, 2);
        add_action('init', [$this, 'schedule'], 30);
        add_action('blanco_search_batch', [self::class, 'batch']);
    }
    public static function types(): array {
        return array_values(array_diff(get_post_types(['public'=>true, 'exclude_from_search'=>false], 'names'), ['attachment']));
    }
    public static function text(array $fields, array $values): string {
        $parts = [];
        foreach ($fields as $field) {
            $value = $values[$field['name']] ?? null;
            if (in_array($field['type'], ['text','textarea','wysiwyg'], true) && is_string($value)) {
                $parts[] = html_entity_decode(wp_strip_all_tags(strip_shortcodes($value)), ENT_QUOTES, 'UTF-8');
            } elseif ($field['type'] === 'group' && is_array($value)) {
                $parts[] = self::text($field['sub_fields'] ?? [], $value);
            } elseif (in_array($field['type'], ['repeater','flexible_content'], true) && is_array($value)) {
                foreach ($value as $row) {
                    if (!is_array($row)) continue;
                    $children = $field['sub_fields'] ?? [];
                    if ($field['type'] === 'flexible_content') {
                        foreach ($field['layouts'] ?? [] as $layout) {
                            if ($layout['name'] === ($row['acf_fc_layout'] ?? '')) $children = $layout['sub_fields'];
                        }
                    }
                    $parts[] = self::text($children, $row);
                }
            }
        }
        return trim(preg_replace('/\s+/u', ' ', implode(' ', $parts)) ?? '');
    }
    public static function index($id): void {
        if (!is_numeric($id) || wp_is_post_revision($id) || wp_is_post_autosave($id)) return;
        $id = (int) $id;
        if(get_post_type($id) === BlancoSectionLibrary::TYPE){foreach(BlancoSectionLibrary::usage($id) as $used)self::index($used->ID);return;}
        if (!in_array(get_post_type($id), self::types(), true)) return;
        if (!function_exists('acf_get_field_groups')) return;
        $fields = [];
        foreach (acf_get_field_groups(['post_id'=>$id]) as $group) $fields = array_merge($fields, acf_get_fields($group) ?: []);
        $values = get_fields($id, false) ?: [];
        // Linked sections use their source text and the same schema as ordinary sections.
        foreach($fields as $field)if(isset($values[$field['name']]))$values[$field['name']]=BlancoSectionLibrary::names($values[$field['name']],$field);
        if(isset($values['stroken']))$values['stroken']=BlancoSectionLibrary::expand($values['stroken']);
        update_post_meta($id, self::META, self::text($fields, $values));
    }
    public function schedule(): void {
        if (get_option('blanco_search_index_version') !== '1' && !wp_next_scheduled('blanco_search_batch')) wp_schedule_single_event(time()+5, 'blanco_search_batch', [0]);
    }
    public static function batch(int $after = 0): void {
        global $wpdb;
        $ids = $wpdb->get_col($wpdb->prepare("SELECT ID FROM {$wpdb->posts} WHERE ID > %d AND post_status = 'publish' ORDER BY ID LIMIT 50", $after));
        foreach ($ids as $id) self::index($id);
        if (count($ids) === 50) wp_schedule_single_event(time()+5, 'blanco_search_batch', [(int) end($ids)]);
        else update_option('blanco_search_index_version', '1', false);
    }
    public static function args(string $term, string $type = '', int $page = 1, string $lang = ''): array {
        $types = self::types();
        return ['post_type'=>in_array($type, $types, true) ? $type : $types, 'post_status'=>'publish', 'has_password'=>false, 's'=>$term, 'blanco_site_search'=>true, 'posts_per_page'=>12, 'paged'=>max(1,$page), 'lang'=>$lang];
    }
    public static function search(string $sql, $query): string {
        if (!$query->get('blanco_site_search')) return $sql;
        global $wpdb;
        $terms = preg_split('/\s+/u', trim((string) $query->get('s')), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $clauses = [];
        foreach (array_slice($terms, 0, 12) as $term) {
            $like = '%' . $wpdb->esc_like($term) . '%';
            $clauses[] = $wpdb->prepare("({$wpdb->posts}.post_title LIKE %s OR {$wpdb->posts}.post_content LIKE %s OR {$wpdb->posts}.post_excerpt LIKE %s OR EXISTS (SELECT 1 FROM {$wpdb->postmeta} sm WHERE sm.post_id = {$wpdb->posts}.ID AND sm.meta_key = %s AND sm.meta_value LIKE %s))", $like,$like,$like,self::META,$like);
        }
        return $clauses ? ' AND (' . implode(' AND ', $clauses) . ") AND {$wpdb->posts}.post_password = '' " : $sql;
    }
    public static function order(string $sql, $query): string {
        if (!$query->get('blanco_site_search') || $query->get('blanco_search_explicit_order') || !$query->get('s')) return $sql;
        global $wpdb;
        return $wpdb->prepare("({$wpdb->posts}.post_title LIKE %s) DESC, {$wpdb->posts}.post_date DESC, {$wpdb->posts}.ID DESC", '%'.$wpdb->esc_like($query->get('s')).'%');
    }
}
