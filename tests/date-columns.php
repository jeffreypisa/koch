<?php
use Blanco\DateColumns;
require_once ABSPATH.'wp-admin/includes/admin.php';
$old_screen=get_current_screen();$old_query=$GLOBALS['wp_the_query'];$posts=[];$checks=0;
$check=static function($ok,$msg)use(&$checks){if(!$ok)throw new RuntimeException($msg);$checks++;};
register_post_type('blanco_dates',['public'=>true,'show_ui'=>true]);
acf_add_local_field_group(['key'=>'group_blanco_date_test','title'=>'Date test','fields'=>[
 ['key'=>'field_blanco_date_test_when','name'=>'when','label'=>'Evenementdatum','type'=>'date_picker'],
 ['key'=>'field_blanco_date_test_time','name'=>'start_time','label'=>'Begintijd','type'=>'date_time_picker'],
 ['key'=>'field_blanco_date_test_text','name'=>'other','label'=>'Text','type'=>'text'],
],'location'=>[[['param'=>'post_type','operator'=>'==','value'=>'blanco_dates']]]]);
try{
 set_current_screen('edit-blanco_dates');
 $fields=DateColumns::date_columns('blanco_dates');$check(count($fields)===2,'Only actual date fields create columns');
 $columns=apply_filters('manage_blanco_dates_posts_columns',['title'=>'Titel','date'=>'Datum']);
 $check(isset($columns['content_date_when'],$columns['content_date_start_time'])&&$columns['date']==='Publicatiedatum','Label and publication date remain distinct');
 $check(isset(apply_filters('manage_edit-blanco_dates_sortable_columns',[])['content_date_when']),'Date column sortable');
 foreach(['late'=>'20261201','early'=>'20260101','none'=>''] as $name=>$date){$id=wp_insert_post(['post_type'=>'blanco_dates','post_status'=>'publish','post_title'=>$name]);$posts[$name]=$id;if($date)update_post_meta($id,'when',$date);}
 add_post_meta($posts['late'],'when','20261201');
 $query=new WP_Query();$GLOBALS['wp_the_query']=$query;
 $ids=wp_list_pluck($query->query(['post_type'=>'blanco_dates','post_status'=>'publish','posts_per_page'=>-1,'orderby'=>'content_date_when','order'=>'ASC']),'ID');
 $check($ids===[$posts['early'],$posts['late'],$posts['none']],'Ascending dates, missing last and no duplicate rows');
 $query=new WP_Query();$GLOBALS['wp_the_query']=$query;
 $ids=wp_list_pluck($query->query(['post_type'=>'blanco_dates','post_status'=>'publish','posts_per_page'=>-1,'orderby'=>'content_date_when','order'=>'DESC']),'ID');
 $check($ids===[$posts['late'],$posts['early'],$posts['none']],'Descending dates, missing retained last');
 ob_start();do_action('manage_blanco_dates_posts_custom_column','content_date_when',$posts['none']);$html=ob_get_clean();$check($html==='—','Empty date shown honestly');
 update_post_meta($posts['none'],'when','20260231');ob_start();do_action('manage_blanco_dates_posts_custom_column','content_date_when',$posts['none']);$html=ob_get_clean();$check($html==='—','Invalid calendar date not normalized to another date');
 ob_start();do_action('manage_blanco_dates_posts_custom_column','content_date_when',$posts['early']);$html=ob_get_clean();$check($html!=='—'&&str_contains($html,'2026'),'Valid date rendered');
 echo "Blanco date columns: $checks checks passed.\n";
}finally{foreach($posts as $id)wp_delete_post($id,true);$GLOBALS['wp_the_query']=$old_query;$GLOBALS['current_screen']=$old_screen;unregister_post_type('blanco_dates');}
