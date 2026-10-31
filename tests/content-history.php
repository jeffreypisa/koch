<?php
use Blanco\WebsiteContent;
use Blanco\ContentHistory;
use Blanco\Cache;
$old=get_option('blanco_content_id',null);$old_user=get_current_user_id();$users=[];$doc=0;$checks=0;
$check=static function($ok,$msg)use(&$checks){if(!$ok)throw new RuntimeException($msg);$checks++;};
$entries=static function()use(&$doc){return get_posts(['post_type'=>ContentHistory::TYPE,'post_status'=>'private','numberposts'=>-1,'meta_key'=>'_blanco_document','meta_value'=>$doc,'orderby'=>'ID','order'=>'DESC']);};
if(!function_exists('sg_cachepress_purge_cache')){function sg_cachepress_purge_cache(){$GLOBALS['blanco_cache_stub_calls']=($GLOBALS['blanco_cache_stub_calls']??0)+1;}}
$purges=0;$purged=static function()use(&$purges){$purges++;};add_action('blanco/shared_content_cache_purged',$purged);
try{
 foreach(['editor','subscriber'] as $role){$id=wp_insert_user(['user_login'=>'blanco_history_'.wp_generate_password(10,false),'user_pass'=>wp_generate_password(30),'role'=>$role]);if(is_wp_error($id))throw new RuntimeException($id->get_error_message());$users[$role]=$id;}
 wp_set_current_user($users['editor']);
 $doc=wp_insert_post(['post_type'=>WebsiteContent::TYPE,'post_status'=>'publish','post_title'=>'History fixture','post_author'=>$users['editor']]);update_option('blanco_content_id',$doc,false);
 WebsiteContent::store(['field_blanco_telefoon'=>'First','field_blanco_email'=>'first@example.com']);
 $first=$entries()[0];$check(count($entries())===1 && (int)$first->post_author===$users['editor'],'Changes record actor');
 WebsiteContent::store(['field_blanco_telefoon'=>'First','field_blanco_email'=>'first@example.com']);$check(count($entries())===1,'Unchanged save creates no history');
 WebsiteContent::store(['field_blanco_telefoon'=>'Second','field_blanco_email'=>'second@example.com']);$second=$entries()[0];
 ContentHistory::restore($second->ID);$check(get_field('telefoon',$doc)==='First'&&get_field('email',$doc)==='first@example.com','All changed fields restored together');
 $check(count($entries())===3,'Restore creates new history');
 $restored=$entries()[0];$reject=static fn()=> 'Veldregel gewijzigd';add_filter('acf/validate_value/key=field_blanco_telefoon',$reject);
 try{ContentHistory::restore($restored->ID);$check(false,'Changed ACF validation must reject restore');}catch(RuntimeException $e){$check(get_field('telefoon',$doc)==='First'&&get_field('email',$doc)==='first@example.com','Current ACF validation prevents all writes');}
 remove_filter('acf/validate_value/key=field_blanco_telefoon',$reject);acf_reset_validation_errors();
 try{ContentHistory::restore($second->ID);$check(false,'Stale restore rejected');}catch(RuntimeException $e){$check(get_field('telefoon',$doc)==='First','Conflicting restore writes nothing');}
 WebsiteContent::store(['field_blanco_socials'=>[['field_blanco_social_naam'=>'Example','field_blanco_social_url'=>'https://example.com']]]);$social=$entries()[0];
 ContentHistory::restore($social->ID);$check(!get_field('socials',$doc),'Repeater can restore empty original value');
 wp_set_current_user($users['subscriber']);$check(!ContentHistory::allowed($first->ID),'Subscriber cannot inspect changes');
 try{ContentHistory::restore($first->ID);$check(false,'Subscriber restore blocked');}catch(RuntimeException $e){$check(get_field('telefoon',$doc)==='First','Subscriber cannot modify content');}
 wp_set_current_user($users['editor']);
 $forged=wp_insert_post(['post_type'=>ContentHistory::TYPE,'post_status'=>'private']);update_post_meta($forged,'_blanco_document',$doc);update_post_meta($forged,'_blanco_changes',['field_missing'=>['before'=>'a','after'=>'b','label'=>'Unknown']]);
 $check(!ContentHistory::allowed($forged),'Missing field blocks access and restore');
 wp_delete_post($forged,true);
 $bars=static function($config){$config['modules']['bars']=true;return $config;};add_filter('blanco_config',$bars);
 WebsiteContent::store(['field_blanco_meldingen'=>[['field_blanco_melding_tekst'=>'Hidden module content','field_blanco_melding_link'=>false]]]);$header=$entries()[0];remove_filter('blanco_config',$bars);
 $check(!ContentHistory::allowed($header->ID),'Disabled module history hidden');
 update_post_meta($first->ID,'_blanco_document',$doc+999);$check(!ContentHistory::allowed($first->ID),'History from another content document rejected');update_post_meta($first->ID,'_blanco_document',$doc);
 $fields=ContentHistory::fields();$check(!ContentHistory::valid_values(['field_blanco_socials'=>[['field_unlisted'=>'bad']]],$fields),'Nested schema changes rejected');
 $check(!ContentHistory::valid_values(['field_blanco_archiefteksten'=>[['field_blanco_archief_type'=>'missing-type']]],$fields),'Removed select choice rejected');
 Cache::flush();$check($purges===1,'Multiple saves and restores purge once');Cache::flush();$check($purges===1,'No duplicate purge');
 if(isset($GLOBALS['blanco_cache_stub_calls']))$check($GLOBALS['blanco_cache_stub_calls']===1,'SiteGround purge API called once');
 $template=wp_insert_post(['post_type'=>BlancoSectionLibrary::TYPE,'post_status'=>'publish','post_title'=>'Temporary cache fixture']);Cache::flush();$check($purges===2,'Native template save also queues shared cache');wp_delete_post($template,true);
 ob_start();ContentHistory::screen();$html=ob_get_clean();$check(str_contains($html,'Voor de wijziging')&&str_contains($html,'blanco_history_restore'),'History screen renders diffs and secure restore form');
 echo "Blanco history/cache: $checks checks passed.\n";
}finally{
 foreach($entries() as $entry)wp_delete_post($entry->ID,true);
 if($doc)wp_delete_post($doc,true);
 if($old===null)delete_option('blanco_content_id');else update_option('blanco_content_id',$old,false);
 require_once ABSPATH.'wp-admin/includes/user.php';foreach($users as $user)wp_delete_user($user);wp_set_current_user($old_user);remove_action('blanco/shared_content_cache_purged',$purged);
}
