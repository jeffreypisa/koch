<?php
/** Loaded only by the temporary local test bridge, never by the theme. */
if (!defined('ABSPATH') || !defined('BLANCO_E2E_STATE_FILE')) return;
$blanco_e2e_state = json_decode((string) @file_get_contents(BLANCO_E2E_STATE_FILE), true);
$blanco_e2e_cli = defined('WP_CLI') && WP_CLI;
if (!is_array($blanco_e2e_state)) return;
$blanco_e2e_token = $blanco_e2e_cli ? getenv('BLANCO_E2E_TOKEN') : ($_SERVER['HTTP_X_BLANCO_E2E'] ?? '');
$blanco_e2e_authorized = is_string($blanco_e2e_token) && hash_equals($blanco_e2e_state['token'], $blanco_e2e_token);
if (!$blanco_e2e_authorized || (!$blanco_e2e_cli && time() > $blanco_e2e_state['expires'])) {
    $fixture_ids = array_filter(array_map('absint', $blanco_e2e_state['posts'] ?? []));
    if (!$blanco_e2e_cli && $fixture_ids) {
        // Keep published test pages out of ordinary requests and the editor's page list.
        add_filter('posts_where', static function (string $where) use ($fixture_ids): string {
            global $wpdb;
            return $where . " AND {$wpdb->posts}.ID NOT IN (" . implode(',', $fixture_ids) . ')';
        });
    }
    return;
}

add_action('init', static function () {
    register_post_type('blanco_e2e', ['public'=>true,'show_ui'=>false,'has_archive'=>true,'rewrite'=>false,'supports'=>['title','editor']]);
    register_taxonomy('blanco_e2e_group', 'blanco_e2e', ['public'=>true,'show_ui'=>false,'hierarchical'=>true,'rewrite'=>false]);
});
add_filter('blanco_config', static function ($config) {
    $config['modules']['archive_filters'] = true;
    $config['modules']['gallery'] = true;
    $config['modules']['video'] = true;
    $config['archives']['blanco_e2e'] = ['post_type'=>'blanco_e2e','title'=>'Browser filter fixture','per_page'=>2,'load'=>'more','search'=>true,'sort'=>true,'filters'=>[
        'blanco_e2e_group'=>['name'=>'blanco_e2e_group','label'=>'Groep','type'=>'checkbox','source'=>'taxonomy','show_hierarchy'=>true]
    ]];
    return $config;
});
// The filter client's canonical URL includes archive_key, including after reload.
add_filter('request', static function ($query) {
    if (($_GET['archive_key'] ?? '') === 'blanco_e2e') { $query['post_type']='blanco_e2e'; unset($query['name'],$query['pagename']); }
    return $query;
});
// CLI lifecycle must see real saved locations: WordPress writes them when deleting a menu.
if (!(defined('WP_CLI') && WP_CLI)) add_filter('theme_mod_nav_menu_locations', static function ($locations) use ($blanco_e2e_state) {
    $locations=[];
    foreach (['footer','primary','mobile','takeover_primary','takeover_secondary_1'] as $key) $locations[$key]=$blanco_e2e_state['menu'] ?? 0;
    return $locations;
});
add_filter('blanco_header', static function ($config) {
    $mode = sanitize_key($_GET['e2e_menu'] ?? 'mega_dropdown');
    $scroll = sanitize_key($_GET['e2e_scroll'] ?? 'reveal');
    $config['mode'] = in_array($mode,['normal','mega_dropdown','takeover'],true) ? $mode : 'mega_dropdown';
    $config['scroll'] = in_array($scroll,['static','fixed','reveal'],true) ? $scroll : 'reveal';
    $config['interaction'] = ($_GET['e2e_interaction'] ?? '') === 'click' ? 'click' : 'hover';
    return $config;
});
// Fixture lifecycle must never send mail, including registration hooks.
add_filter('pre_wp_mail', '__return_false');
add_action('send_headers', static function () { nocache_headers(); header('X-Robots-Tag: noindex, nofollow'); });

add_filter('blanco_section_context', static function ($context, $row) use ($blanco_e2e_state) {
    $anchor = $row['anker'] ?? '';
    if (!in_array($anchor,['browser-slider','browser-slider-single'],true) ||
        get_permalink(get_queried_object_id()) !== ($blanco_e2e_state['pages']['components'] ?? null)) return $context;
    $ids = $blanco_e2e_state['slider_cards'];
    if ($anchor==='browser-slider-single') $ids = array_slice($ids,0,1);
    $cards = array_map(static fn($id)=>Blanco\Content::card(get_post($id)),$ids);
    $context['section']['tekst'] = Blanco\Components::swiper($cards);
    return $context;
},10,2);
