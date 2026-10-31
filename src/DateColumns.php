<?php
namespace Blanco;
use DateTimeImmutable;
final class DateColumns {
    public function __construct(){add_action('current_screen',[$this,'register_date_columns']);add_filter('posts_clauses',[$this,'sort_date_column'],10,2);}
    /** Use the actual ACF date fields of the current post type, not publication dates. */
    public static function date_columns(string $type): array {
        $fields = [];
        foreach (acf_get_field_groups(['post_type' => $type]) as $group) {
            foreach (acf_get_fields($group) ?: [] as $field) {
                if (in_array($field['type'], ['date_picker', 'date_time_picker'], true) && !empty($field['name'])) {
                    $fields['content_date_' . $field['name']] = $field;
                }
            }
        }
        return $fields;
    }

    public function register_date_columns($screen): void {
        if ($screen->base !== 'edit' || !$screen->post_type) { return; }
        $fields = self::date_columns($screen->post_type);
        if (!$fields) { return; }
        add_filter('manage_' . $screen->post_type . '_posts_columns', static function ($columns) use ($fields) {
            $result = [];
            foreach ($columns as $key => $label) {
                if ($key === 'date') {
                    foreach ($fields as $name => $field) {
                        $result[$name] = $field['label'];
                    }
                    $label = 'Publicatiedatum';
                }
                $result[$key] = $label;
            }
            return $result;
        });
        add_filter('manage_edit-' . $screen->post_type . '_sortable_columns', static function ($columns) use ($fields) {
            foreach ($fields as $name => $field) { $columns[$name] = $name; }
            return $columns;
        });
        add_action('manage_' . $screen->post_type . '_posts_custom_column', static function ($column, $id) use ($fields) {
            if (!isset($fields[$column])) { return; }
            $field = $fields[$column];
            $raw = (string) get_post_meta($id, $field['name'], true);
            $format = $field['type'] === 'date_picker' ? 'Ymd' : 'Y-m-d H:i:s';
            $date = DateTimeImmutable::createFromFormat('!' . $format, $raw, wp_timezone());
            if (!$date || $date->format($format) !== $raw) { echo '—'; return; }
            $display = get_option('date_format') . ($field['type'] === 'date_time_picker' ? ' ' . get_option('time_format') : '');
            echo esc_html(wp_date($display, $date->getTimestamp(), wp_timezone()));
        }, 10, 2);
    }

    public function sort_date_column(array $clauses, $query): array {
        if (!is_admin() || !$query->is_main_query()) { return $clauses; }
        $type = $query->get('post_type');
        $orderby = $query->get('orderby');
        if (!is_string($type) || !is_string($orderby) || !str_starts_with($orderby, 'content_date_')) { return $clauses; }
        $fields = self::date_columns($type);
        if (!isset($fields[$orderby])) { return $clauses; }
        global $wpdb;
        // A scalar subquery keeps undated posts visible and avoids duplicate rows.
        $date = $wpdb->prepare("(SELECT MIN(NULLIF(event_date.meta_value, '')) FROM {$wpdb->postmeta} event_date WHERE event_date.post_id = {$wpdb->posts}.ID AND event_date.meta_key = %s)", $fields[$orderby]['name']);
        $direction = strtoupper((string) $query->get('order')) === 'DESC' ? 'DESC' : 'ASC';
        $clauses['orderby'] = "$date IS NULL ASC, $date $direction, {$wpdb->posts}.ID $direction";
        return $clauses;
    }

}
