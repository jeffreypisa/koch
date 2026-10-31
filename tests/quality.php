<?php
/** wp eval-file tests/quality.php: temporary posts, terms and crop image; always cleaned up. */
use Blanco\Archive;
use Blanco\Components;
$_SERVER['SERVER_NAME']=wp_parse_url(home_url(),PHP_URL_HOST);
$checks=0;$posts=[];$terms=[];$attachment=0;
$check=static function($ok,$label)use(&$checks){if(!$ok)throw new RuntimeException($label);$checks++;};
register_post_type('blanco_quality',['public'=>true,'exclude_from_search'=>false]);
register_taxonomy('blanco_quality_group','blanco_quality',['public'=>true,'hierarchical'=>true]);
acf_add_local_field_group(['key'=>'group_blanco_quality','title'=>'Test fields','fields'=>[['key'=>'field_blanco_quality_text','name'=>'quality_text','label'=>'Text','type'=>'text']],'location'=>[[['param'=>'post_type','operator'=>'==','value'=>'blanco_quality']]]]);
$needle='blancoquality'.strtolower(wp_generate_password(8,false));
$config=static function($config,$key){if($key!=='quality')return$config;return ['post_type'=>'blanco_quality','title'=>'Quality','per_page'=>4,'load'=>'more','search'=>true,'sort'=>true,'filters'=>[
 'blanco_quality_group'=>['name'=>'blanco_quality_group','type'=>'checkbox','source'=>'taxonomy','show_hierarchy'=>true],
 'quality_number'=>['name'=>'quality_number','type'=>'range','source'=>'meta','options'=>['min'=>0,'max'=>13]],
 'quality_date'=>['name'=>'quality_date','type'=>'date_range','source'=>'meta'],
]];};
add_filter('blanco_archive_config',$config,10,2);
try {
 foreach(['parent','child','other']as$name){$r=wp_insert_term('Blanco quality '.$name.' '.$needle,'blanco_quality_group',['parent'=>$name==='child'?$terms['parent']:0]);if(is_wp_error($r))throw new RuntimeException($r->get_error_message());$terms[$name]=$r['term_id'];}
 for($i=0;$i<16;$i++){
  $id=wp_insert_post(['post_type'=>'blanco_quality','post_title'=>($i===1?$needle.' ':'').'Quality '.$i,'post_status'=>$i===14?'private':'publish','post_password'=>$i===15?'protected':'','post_date'=>'2026-01-01 12:00:00']);$posts[]=$id;
  $group=$i<8?'parent':($i<12?'child':'other');wp_set_object_terms($id,[$terms[$group]],'blanco_quality_group');
  update_post_meta($id,'quality_number',$i);update_post_meta($id,'quality_date',sprintf('2026-01-%02d',$i+1));
  update_field('field_blanco_quality_text',$i===0||$i>=14?$needle:'Another text',$id);BlancoSearch::index($id);
 }
 $a=Archive::context('quality',[]);$b=Archive::context('quality',['paged'=>2]);
 $ids=static fn($ctx)=>array_map(static fn($post)=>(int)$post->ID,iterator_to_array($ctx['posts']));
 $check($a['total']===14 && count($a['posts'])===4,'Public-only bounded results');
 $check(!array_intersect($ids($a),$ids($b)),'Stable pagination for identical publication dates');
 $static=array_merge(Timber\Timber::context(),$a,['ajax_enabled'=>false]);
 $html=Timber\Timber::compile('archive.twig',$static);
 $check(!str_contains($html,'data-filter-form') && str_contains($html,'Volgende pagina'),'Disabled AJAX retains native form and next-page link');
 $html=Timber\Timber::compile('partials/archive-results.twig',array_merge($a,['load_mode'=>'pages']));
 $check(str_contains($html,'data-filter-pagination') && str_contains($html,'results_page=2'),'Page mode renders real pagination links');
 $forged=Archive::context('quality',['post_type'=>'page','post_types'=>['page'],'posts_per_page'=>9999,'tease_template'=>'../../wp-config.php']);
 $check($forged['total']===14 && count($forged['posts'])===4,'Request cannot change configured post type, template or page size');
 $parent=get_term($terms['parent'])->slug;$child=get_term($terms['child'])->slug;$other=get_term($terms['other'])->slug;
 $selected=Archive::context('quality',['blanco_quality_group'=>[$parent,$child]]);
 $check($selected['total']===4,'Specific child replaces broad parent selection');
 $counts=$selected['option_counts']['blanco_quality_group'];
 $check($counts[$parent]===12 && $counts[$child]===4 && $counts[$other]===2,'Independent counts honor public content and descendants');
 $selected=Archive::context('quality',['blanco_quality_group'=>[$child,$other]]);
 $check($selected['total']===6,'Multiple independent selections');
 $range=Archive::context('quality',['min_quality_number'=>'2','max_quality_number'=>'5']);$check($range['total']===4,'Numeric range filtering');
 $range=Archive::context('quality',['from_quality_date'=>'04-01-2026','to_quality_date'=>'06-01-2026']);$check($range['total']===3,'Date range filtering');
 $search=Archive::context('quality',['s'=>$needle,'sort'=>'relevance']);$check($search['total']===2,'Search includes schema-approved ACF text and excludes private/password content');
 $check($ids($search)[0]===$posts[1],'Title relevance ranks before ACF-only match');
 $check(Archive::context('quality',['s'=>['bad']])['total']===14,'Malformed scalar input does not crash');
 try{Archive::context('not-configured',[]);$check(false,'Unknown overview accepted');}catch(InvalidArgumentException $e){$check(true,'Unknown overview rejected');}
 // Pixel-level check: original red/blue source remains intact while square crop follows the chosen focus.
 require_once ABSPATH.'wp-admin/includes/file.php';require_once ABSPATH.'wp-admin/includes/media.php';require_once ABSPATH.'wp-admin/includes/image.php';
 $temp=wp_tempnam('blanco-quality.png');$im=imagecreatetruecolor(200,100);imagefilledrectangle($im,0,0,99,99,imagecolorallocate($im,255,0,0));imagefilledrectangle($im,100,0,199,99,imagecolorallocate($im,0,0,255));imagepng($im,$temp);imagedestroy($im);
 $attachment=media_handle_sideload(['name'=>'blanco-quality.png','tmp_name'=>$temp],0);if(is_wp_error($attachment))throw new RuntimeException($attachment->get_error_message());
 $original=get_attached_file($attachment);$hash=hash_file('sha256',$original);
 update_post_meta($attachment,BlancoImageCrops::META,['focus'=>['x'=>.75,'y'=>.5,'zoom'=>1],'ratios'=>[]]);
 $media=BlancoImageCrops::presentation($attachment,'1x1');$check($media['width']===100 && $media['height']===100,'Crop ratio correct without upscaling');
 $file=dirname($original).'/'.basename(wp_parse_url($media['url'],PHP_URL_PATH));$im=imagecreatefromstring(file_get_contents($file));$pixel=imagecolorsforindex($im,imagecolorat($im,50,50));imagedestroy($im);
 $check($pixel['blue']>240 && $pixel['red']<10,'Saved focus reaches generated pixels');
 $check(hash_file('sha256',$original)===$hash,'Original image unchanged');
 foreach(['3x2'=>1.5,'3x4'=>.75]as$ratio=>$expected){$variant=BlancoImageCrops::presentation($attachment,$ratio);$check(abs($variant['width']/$variant['height']-$expected)<.02,'New '.$ratio.' crop has the requested geometry');}
 $html=Components::image($attachment,['ratio'=>'1x1']);$check(str_contains($html,'width="100"')&&str_contains($html,'height="100"')&&str_contains($html,'srcset='),'Image helper uses shared crop and responsive derivatives');
 try{BlancoImageCrops::clean(['x'=>'bad']);$check(false,'Invalid crop accepted');}catch(RuntimeException $e){$check(true,'Invalid crop rejected');}
 echo "Blanco quality: $checks integration checks passed.\n";
} finally {
 remove_filter('blanco_archive_config',$config,10);
 foreach($posts as$id)wp_delete_post($id,true);
 foreach($terms as$id)wp_delete_term($id,'blanco_quality_group');
 if(is_int($attachment)&&$attachment)wp_delete_attachment($attachment,true);
 unregister_taxonomy('blanco_quality_group');unregister_post_type('blanco_quality');
}
