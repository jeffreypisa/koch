<?php
/** Only requested --activate on the validated new local installation. */
if (!defined('WP_CLI') || !WP_CLI) throw new RuntimeException('CLI only.');
$data=json_decode(getenv('BLANCO_START_PROJECT'),true);
if(!$data || get_stylesheet()!==$data['slug'] || realpath(get_template_directory())!==realpath($data['theme_path'])) throw new RuntimeException('The expected project theme is not active.');
if(!function_exists('acf_add_local_field_group') || !defined('ACF_PRO')) throw new RuntimeException('ACF Pro must be active.');
$home=(int)get_option('page_on_front');
$created=false;
if(get_option('show_on_front')!=='page' || !$home || get_post_status($home)!=='publish' || get_post_type($home)!=='page'){
    $home=wp_insert_post(['post_type'=>'page','post_title'=>'Home','post_content'=>'','post_status'=>'publish'],true);
    if(is_wp_error($home))throw new RuntimeException($home->get_error_message());
    update_option('page_on_front',$home);update_option('show_on_front','page');$created=true;
}
$menu=0;$locations=get_theme_mod('nav_menu_locations',[]);
if(empty($locations['primary'])){
    $menu=wp_create_nav_menu('Hoofdnavigatie');
    if(is_wp_error($menu))throw new RuntimeException($menu->get_error_message());
    $item=wp_update_nav_menu_item($menu,0,['menu-item-title'=>'Home','menu-item-type'=>'post_type','menu-item-object'=>'page','menu-item-object-id'=>$home,'menu-item-status'=>'publish']);
    if(is_wp_error($item))throw new RuntimeException($item->get_error_message());
    $locations['primary']=$menu;set_theme_mod('nav_menu_locations',$locations);
}
update_option('blogname',$data['name']);
update_option('blog_public',0);
update_option('default_comment_status','closed');update_option('default_ping_status','closed');
echo 'BLANCO_START_JSON:'.wp_json_encode(['homepage'=>$home,'homepage_created'=>$created,'menu_created'=>(int)$menu,'noindex'=>true])."\n";
