<?php
use Blanco\Content;
use Blanco\Theme;
$checks=0;$id=0;
$check=static function($ok,$label)use(&$checks){if(!$ok)throw new RuntimeException($label);$checks++;};
try {
 $check(!array_filter(get_editor_stylesheets(),static fn($url)=>str_contains($url,'/dist/editor.css')),'Frontend resets do not override the normal classic editor');
 $post=get_post_type_object('post');
 $check($post && !$post->public && !$post->publicly_queryable && !$post->show_ui && !$post->show_in_rest,'Native posts disabled');
 $check($post->cap->create_posts==='do_not_allow','New-post capability closed');
 $check(!isset(Content::types()['post']) && !in_array('post',BlancoSearch::types(),true),'Posts absent from public collection and search types');
 $check(!isset(Theme::config()['archives']['post']) && !isset(Theme::config()['single']['post']),'No stock blog configuration');
 register_post_type('blanco_defaults_test',['public'=>true,'publicly_queryable'=>true,'show_in_rest'=>true,'supports'=>['title','editor','comments','trackbacks']]);
 $check(!use_block_editor_for_post_type('page') && !use_block_editor_for_post_type('blanco_defaults_test'),'Gutenberg disabled for pages and custom types');
 $check(!apply_filters('use_widgets_block_editor',true),'Classic widget editor retained');
 Blanco\WordPressDefaults::disable();
 $id=wp_insert_post(['post_type'=>'blanco_defaults_test','post_title'=>'Defaults fixture','post_status'=>'publish','comment_status'=>'open','ping_status'=>'open']);
 $check(!use_block_editor_for_post($id),'Existing content uses the classic editor');
 $check(post_type_supports('blanco_defaults_test','editor'),'Classic content editing support retained');
 $check(!comments_open($id) && !pings_open($id),'Comments and pings closed despite existing open status');
 $check(!post_type_supports('blanco_defaults_test','comments') && !post_type_supports('blanco_defaults_test','trackbacks'),'Comment editor controls removed');
 $check(isset(Content::types()['blanco_defaults_test']) && count(Content::collection(['berichttype'=>'blanco_defaults_test']))===1,'Site-owned types and collection queries retained');
 $check(apply_filters('comments_array',[(object)['comment_content'=>'hidden']],$id)===[],'Existing comments never rendered');
 $routes=rest_get_server()->get_routes();
 $check(!isset($routes['/wp/v2/posts']) && !isset($routes['/wp/v2/comments']),'REST post and comment collections unavailable');
 $check(!array_filter(array_keys($routes),static fn($route)=>str_starts_with($route,'/wp/v2/comments/')),'REST comment detail routes unavailable');
 $methods=apply_filters('xmlrpc_methods',['pingback.ping'=>'callback','wp.newComment'=>'callback','wp.getPosts'=>'callback']);
 $check(array_keys($methods)===['wp.getPosts'],'Comment and pingback XML-RPC closed');
 echo "WordPress defaults: $checks checks passed.\n";
} finally {if($id)wp_delete_post($id,true);unregister_post_type('blanco_defaults_test');}
