<?php
/** WP-CLI only. Every created object is immediately recorded for scoped cleanup. */
if (!defined('WP_CLI') || !WP_CLI) throw new RuntimeException('CLI only.');
$root = realpath(getenv('BLANCO_E2E_ROOT'));
if ($root !== realpath(get_template_directory()) || !class_exists('Blanco\Theme') || !function_exists('acf_get_field')) throw new RuntimeException('The selected WordPress installation must run this theme with ACF Pro.');
$action = getenv('BLANCO_E2E_ACTION');
if ($action === 'inspect') {
    echo 'BLANCO_E2E_JSON:'.wp_json_encode(['url'=>home_url('/'),'wpPath'=>ABSPATH,'muDir'=>WPMU_PLUGIN_DIR])."\n";
    return;
}
$file = getenv('BLANCO_E2E_STATE');
$state = json_decode(file_get_contents($file), true);
if (!$state || !hash_equals($state['token'], getenv('BLANCO_E2E_TOKEN'))) throw new RuntimeException('Invalid fixture state.');
$save = static function () use (&$state, $file) { file_put_contents($file, wp_json_encode($state), LOCK_EX); chmod($file,0600); };
$record = static function ($kind, $id) use (&$state, $save) {
    if (is_wp_error($id) || !$id) throw new RuntimeException(is_wp_error($id) ? $id->get_error_message() : 'Could not create fixture.');
    $state[$kind][] = (int)$id; $save(); return (int)$id;
};
if ($action === 'cleanup') {
    if (!post_type_exists('blanco_e2e')) register_post_type('blanco_e2e');
    if (!taxonomy_exists('blanco_e2e_group')) register_taxonomy('blanco_e2e_group','blanco_e2e');
    foreach ($state['posts'] ?? [] as $id) if (get_post($id) && !wp_delete_post($id,true)) throw new RuntimeException('Post cleanup failed.');
    foreach ($state['media'] ?? [] as $id) if (get_post($id) && !wp_delete_attachment($id,true)) throw new RuntimeException('Media cleanup failed.');
    foreach ($state['terms'] ?? [] as $id) { $result=wp_delete_term($id,'blanco_e2e_group'); if(is_wp_error($result))throw new RuntimeException($result->get_error_message()); }
    $read_locations=static fn()=>(get_option('theme_mods_'.get_stylesheet(),[])['nav_menu_locations']??[]);
    $saved_locations=$read_locations();
    if (!empty($state['menu']) && is_nav_menu($state['menu'])) wp_delete_nav_menu($state['menu']);
    if($read_locations()!==$saved_locations)throw new RuntimeException('Menu cleanup changed saved navigation locations; inspect before continuing.');
    require_once ABSPATH.'wp-admin/includes/user.php';
    foreach ($state['users'] ?? [] as $id) if (get_userdata($id) && !wp_delete_user($id)) throw new RuntimeException('User cleanup failed.');
    echo 'BLANCO_E2E_JSON:{"cleaned":true}'."\n"; return;
}
if ($action !== 'setup' || !post_type_exists('blanco_e2e')) throw new RuntimeException('Fixture bridge is not active.');
$prefix = 'Blanco browser '.$state['run'];
$make_page = static function ($name) use ($record,$prefix) {
    return $record('posts', wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_title'=>$prefix.' '.$name,'post_name'=>'blanco-e2e-'.strtolower(str_replace(' ','-',$name)).'-'.substr(md5($prefix),0,8)],true));
};
$controls=$make_page('Components');$empty=$make_page('Empty');$long=$make_page('Long');
wp_update_post(['ID'=>$long,'post_content'=>str_repeat('<p>Browser header scrolling fixture.</p>',70)]);
$images=[];
for($i=1;$i<=3;$i++) {
    $image=imagecreatetruecolor(1600,1000);imagefill($image,0,0,imagecolorallocate($image,40*$i,80,150));
    imagestring($image,5,100,100,'Blanco browser image '.$i,imagecolorallocate($image,255,255,255));
    ob_start();imagepng($image);$png=ob_get_clean();imagedestroy($image);
    $upload=wp_upload_bits('blanco-browser-'.$state['run'].'-'.$i.'.png',null,$png);
    if($upload['error'])throw new RuntimeException($upload['error']);
    $id=$record('media',wp_insert_attachment(['post_title'=>'Browser image '.$i,'post_mime_type'=>'image/png'], $upload['file'],0,true));
    require_once ABSPATH.'wp-admin/includes/image.php';
    wp_update_attachment_metadata($id,wp_generate_attachment_metadata($id,$upload['file']));
    update_post_meta($id,'_wp_attachment_image_alt','Browser image '.$i);$images[]=$id;
}
$state['menu']=(int)wp_create_nav_menu($prefix);$save();
if(!$state['menu'])throw new RuntimeException('Menu creation failed.');
$parent=wp_update_nav_menu_item($state['menu'],0,['menu-item-title'=>'Browser parent','menu-item-url'=>get_permalink($controls),'menu-item-status'=>'publish']);
foreach(['Browser child A','Browser child B'] as $title)wp_update_nav_menu_item($state['menu'],0,['menu-item-title'=>$title,'menu-item-url'=>get_permalink($empty),'menu-item-parent-id'=>$parent,'menu-item-status'=>'publish']);
wp_update_nav_menu_item($state['menu'],0,['menu-item-title'=>'Browser direct','menu-item-url'=>get_permalink($empty),'menu-item-status'=>'publish']);
$groups=[];foreach(['Alpha','Beta']as$name){$term=wp_insert_term('Browser '.$name,'blanco_e2e_group',['slug'=>'browser-'.strtolower($name)]);if(is_wp_error($term))throw new RuntimeException($term->get_error_message());$groups[$name]=$record('terms',$term['term_id']);}
$cards=[];
for($i=1;$i<=7;$i++){
    $id=$record('posts',wp_insert_post(['post_type'=>'blanco_e2e','post_status'=>$i===6?'private':'publish','post_password'=>$i===7?'fixture-secret':'','post_title'=>($i<=5?'Browser public ':'Browser hidden ').$i,'post_content'=>'Browser search fixture.','post_date'=>'2026-01-01 12:00:00'],true));
    wp_set_object_terms($id,[$groups[$i<=3?'Alpha':'Beta']],'blanco_e2e_group');
    if($i<=5) {
        $cards[]=$id;
        set_post_thumbnail($id,$images[0]);
    }
}
$gallery='<div class="js-lightgallery" data-lightbox-enabled="1">';
foreach($images as $imageId) {
    [$url,$width,$height]=wp_get_attachment_image_src($imageId,'full');
    $gallery.=sprintf('<a class="js-gallery-item d-block" href="%s" data-pswp-width="%d" data-pswp-height="%d" aria-label="%s">%s</a>',
        esc_url($url),$width,$height,esc_attr('Vergroot afbeelding: '.get_the_title($imageId)),Blanco\Components::image($imageId));
}
$gallery.='</div>';
$collection=['acf_fc_layout'=>'collectie','weergave'=>'slider','selectie'=>'manual','berichttype'=>'blanco_e2e'];
update_field('field_blanco_stroken',[
    $collection+['titel'=>'Browser slider','geselecteerd'=>$cards],
    $collection+['titel'=>'Browser single','geselecteerd'=>[$cards[0]]],
    ['acf_fc_layout'=>'tekst','titel'=>'Browser gallery','tekst'=>$gallery],
    ['acf_fc_layout'=>'video','titel'=>'Browser YouTube','url'=>'https://youtu.be/cyEJX_5MPMo','poster'=>$images[0]],
    ['acf_fc_layout'=>'video','titel'=>'Browser Vimeo','url'=>'https://vimeo.com/150594088'],
],$controls);
$user=$record('users',wp_insert_user(['user_login'=>'blanco_browser_'.$state['run'],'user_pass'=>wp_generate_password(32,true),'role'=>'subscriber','show_admin_bar_front'=>'true']));
$state['cookie']=['name'=>LOGGED_IN_COOKIE,'value'=>wp_generate_auth_cookie($user,time()+3600,'logged_in'),'url'=>home_url('/'),'httpOnly'=>true,'secure'=>is_ssl() || str_starts_with(home_url(),'https:')];
$state['pages']=['components'=>get_permalink($controls),'empty'=>get_permalink($empty),'long'=>get_permalink($long),'archive'=>add_query_arg(['post_type'=>'blanco_e2e','archive_key'=>'blanco_e2e'],home_url('/'))];$save();
echo 'BLANCO_E2E_JSON:'.wp_json_encode(['ready'=>true])."\n";
