<?php
namespace Blanco;

/** The starter uses pages and site-owned content types, without the built-in blog or comments. */
final class WordPressDefaults {
    public function __construct() {
        add_action('init', [self::class,'disable'], 100);
        // Keep ACF's classic editing screen for pages and site-owned content types.
        add_filter('use_block_editor_for_post','__return_false',100);
        add_filter('use_block_editor_for_post_type','__return_false',100);
        add_filter('use_widgets_block_editor','__return_false',100);
        add_action('admin_menu', static function() {
            remove_submenu_page('themes.php','site-editor.php');
            remove_submenu_page('themes.php','site-editor.php?p=/pattern');
            remove_menu_page('edit.php');
            remove_menu_page('edit-comments.php');
            remove_submenu_page('options-general.php','options-discussion.php');
        },999);
        add_action('admin_bar_menu', static function($bar) {
            $bar->remove_node('comments');
            $bar->remove_node('new-post');
        },999);
        add_action('wp_dashboard_setup', static function() {
            remove_meta_box('dashboard_quick_press','dashboard','side');
            remove_meta_box('dashboard_recent_comments','dashboard','normal');
            remove_meta_box('dashboard_activity','dashboard','normal');
        });
        add_action('admin_init', static function() {
            global $pagenow;
            if ($pagenow==='site-editor.php') wp_die('De blokeditor is uitgeschakeld voor deze website.','',['response'=>403]);
            $type=sanitize_key($_REQUEST['post_type'] ?? 'post');
            $id=(int)($_REQUEST['post'] ?? 0);
            if (in_array($pagenow,['edit-comments.php','comment.php','options-discussion.php'],true)
                || (in_array($pagenow,['edit.php','post-new.php'],true) && $type==='post')
                || ($pagenow==='post.php' && $id && get_post_type($id)==='post')) {
                wp_die('Standaardberichten en reacties zijn uitgeschakeld voor deze website.','',['response'=>403]);
            }
        });
        add_filter('pre_option_default_comment_status',static fn()=>'closed');
        add_filter('pre_option_default_ping_status',static fn()=>'closed');
        add_filter('pre_option_default_pingback_flag',static fn()=>0);
        add_filter('comments_open','__return_false',100);
        add_filter('pings_open','__return_false',100);
        add_filter('comments_array','__return_empty_array',100);
        add_filter('feed_links_show_comments_feed','__return_false');
        add_filter('feed_links_show_posts_feed','__return_false');
        add_action('pre_comment_on_post', static function() {
            wp_die('Reacties zijn uitgeschakeld voor deze website.','',['response'=>403]);
        });
        add_filter('rest_endpoints',static function($routes) {
            foreach (array_keys($routes) as $route) if (preg_match('~^/wp/v2/comments(?:/|$)~',$route)) unset($routes[$route]);
            return $routes;
        });
        add_filter('xmlrpc_methods',static function($methods) {
            foreach (array_keys($methods) as $name) if (str_starts_with($name,'pingback.') || stripos($name,'comment')!==false) unset($methods[$name]);
            return $methods;
        });
        add_action('template_redirect', static function() {
            if (is_comment_feed() || (is_feed() && !get_query_var('post_type')) || is_home() || is_singular('post')
                || ((is_category() || is_tag() || is_author() || is_date()) && !get_query_var('post_type'))) {
                global $wp_query;
                $feed=is_feed();
                $wp_query->set_404(); status_header(404); nocache_headers();
                // Feeds must not continue into WordPress's feed renderer.
                if ($feed) { wp_die('Dit overzicht is niet beschikbaar.','',['response'=>404]); }
            }
        },0);
    }

    public static function disable(): void {
        $post=get_post_type_object('post');
        if ($post) {
            foreach (['public','publicly_queryable','show_ui','show_in_menu','show_in_admin_bar','show_in_nav_menus','show_in_rest','has_archive','query_var','rewrite'] as $key) $post->$key=false;
            $post->exclude_from_search=true;
            $post->cap->create_posts='do_not_allow';
        }
        foreach (get_post_types() as $type) {
            remove_post_type_support($type,'comments');
            remove_post_type_support($type,'trackbacks');
        }
    }
}
