<?php
/** wp eval-file tests/presentation.php — no demo IDs required. */
use Blanco\Sections;
use Blanco\Components;
use Blanco\Theme;
use Timber\Timber;
$_SERVER['SERVER_NAME']=wp_parse_url(home_url(),PHP_URL_HOST);
register_post_type('blanco_present_test',['public'=>true,'has_archive'=>true]);
$archive_config=static function($config,$key){return $key==='blanco_present_test'?['post_type'=>'blanco_present_test','title'=>'Fixture','per_page'=>12,'load'=>'more','search'=>true,'sort'=>true,'filters'=>[]]:$config;};
add_filter('blanco_archive_config',$archive_config,10,2);
$checks=0;$id=0;$website=0;$old=(int)get_option('blanco_content_id');
$check=static function($value,$label)use(&$checks){if(!$value)throw new RuntimeException($label);$checks++;};
$document=static function($html){$dom=new DOMDocument();@$dom->loadHTML('<?xml encoding="UTF-8">'.$html);return new DOMXPath($dom);};
try{
 $check(Sections::inherit(['flag'=>true,'n'=>5,'items'=>[1]],['flag'=>false,'n'=>0,'items'=>[]])===['flag'=>false,'n'=>0,'items'=>[]],'Explicit false, zero and empty selection survive inheritance');
 $check(Sections::inherit(['flag'=>false,'n'=>5],['flag'=>'inherit','n'=>'theme'])===['flag'=>false,'n'=>5],'Only named inherit markers inherit');
 $check(Sections::inherit(['slider'=>['arrows'=>'desktop','dots'=>'mobile']],['slider'=>['arrows'=>false]])['slider']['dots']==='mobile','Nested options retain unmodified defaults');
 $check(Sections::design('tekst',['overlay'=>true])['interrupted']===true,'Overlay interrupts surface');
 $check(Sections::design('tekst',['background_media'=>true])['interrupted']===true,'Background media interrupts surface');
 $check(Sections::design('tekst',['spacing'=>false])['spacing']===false,'Zero-spacing choice remains explicit');
 $check(Sections::design('tekst',['gap'=>'roomy'])['gap_pixels']===40,'Shared roomy collection spacing');
 $check(Sections::design('tekst',['background'=>'javascript:bad'])['background']==='transparent','Invalid background cannot become an attribute');
 $check(Sections::prepare([['acf_fc_layout'=>'tekst','tekst'=>'<p><br></p>']])===[],'Empty rich-text strip removed');
 $check(Sections::prepare([['acf_fc_layout'=>'accordion','titel'=>'Empty','items'=>[]]])===[],'Empty accordion removed');
 $check(Sections::prepare([['acf_fc_layout'=>'../../base']])===[],'Unknown/path-traversal layout rejected');
 $form_field=acf_get_field('field_koch_form_knopstijl');
 $check($form_field['default_value']==='auto'&&array_keys($form_field['choices'])===['auto','primary','text'],'Form button style offers automatic and two explicit choices');
 foreach([[[],false,false],[[],true,true],[['knopstijl'=>'text'],false,true],[['knopstijl'=>'primary'],true,false]] as [$section,$location,$text_submit]){
  $form_html=Timber::compile('sections/koch_formulier.twig',['section'=>$section,'koch_form_image'=>0,'koch_location_page'=>$location,'form_html'=>'<form><button type="submit">Offerte aanvragen</button></form>']);
  $check(str_contains($form_html,'koch-form-text-submit')===$text_submit&&str_contains($form_html,'<button type="submit">'),'Form button style applies to its section and preserves submission');
 }
 $rows=Sections::prepare([['acf_fc_layout'=>'tekst_beeld','titel'=>'Text without image','tekst'=>'<p>Body</p>']]);
 $check(!str_contains($rows[0]['html'],'col-lg-6')&&str_contains($rows[0]['html'],'col-lg-8'),'Missing image leaves a text layout without empty half-column');
 $html=Timber::compile('sections.twig',['sections'=>[['acf_fc_layout'=>'tekst','titel'=>'First'],['acf_fc_layout'=>'tekst','tekst'=>'<p><br></p>'],['acf_fc_layout'=>'tekst','titel'=>'Second']]]);
 $check(substr_count($html,'<section ')===2,'Empty strip does not interrupt real adjacency');
 $check(substr_count($html,'data-section-surface="body"')===2,'Both transparent strips expose same effective page surface');
 $html=Timber::compile('sections.twig',['sections'=>[['acf_fc_layout'=>'tekst','titel'=>'Media','_design'=>['overlay'=>true]],['acf_fc_layout'=>'tekst','titel'=>'Different','_design'=>['background'=>'primary']]]]);
 $check(str_contains($html,'data-section-background-media')&&str_contains($html,'data-section-surface="primary"'),'Interrupted and different surfaces reach markup');
 $item=['titel'=>'Card','tekst'=>'Body','link'=>['url'=>home_url('/'),'title'=>'Home']];
 $html=Components::swiper([$item,$item],[],'card.twig',['card_surface'=>'auto']);
 $check(str_contains($html,'data-card-surface="auto"'),'Cards receive surrounding-surface contract');
 $onlyAction=Timber::compile('sections.twig',['sections'=>[['acf_fc_layout'=>'koch_cta','link'=>$item['link']]]]);
 $check(str_contains($onlyAction,'koch-text-link')&&!str_contains($onlyAction,'koch-cta-image')&&!str_contains($onlyAction,'<h2'),'Action-only CTA renders a link without an empty heading or image column');
 $html=Components::swiper([$item,$item],['arrows'=>false,'dots'=>false]);
 $check(!str_contains($html,'slider-controls')&&!str_contains($html,'swiper-pagination'),'All controls off renders no empty controls or pagination');
 $html=Components::swiper([$item,$item],['arrows'=>'desktop','dots'=>'mobile']);
 $check(str_contains($html,'swiper-control-desktop-only')&&str_contains($html,'swiper-control-mobile-only'),'Arrows and dots have independent breakpoint classes');
 $html=Components::swiper([$item,$item],['mobileOnly'=>true,'loop'=>true]);$xp=$document($html);$settings=json_decode($xp->query('//*[@data-swiper-settings]')->item(0)->getAttribute('data-swiper-settings'),true);
 $check($settings['loop']===false&&$settings['breakpoints'][768]['enabled']===false&&$settings['breakpoints'][1200]['enabled']===false,'Mobile-only slider disables loop and becomes grid above 768px');
 $html=Components::swiper([$item],['arrows'=>true,'desktopArrows'=>false,'dots'=>false]);
 $check(str_contains($html,'swiper-control-mobile-only'),'Explicit desktop false is respected');
 $id=wp_insert_post(['post_type'=>'page','post_title'=>'Presentation fixture','post_status'=>'draft']);
 $ctx=array_merge(Timber::context(),['post'=>Timber::get_post($id),'sections'=>[['acf_fc_layout'=>'tekst','titel'=>'Main fixture']],'bottom_sections'=>[['acf_fc_layout'=>'tekst','titel'=>'Bottom fixture']],'hero_design'=>Sections::design('hero')]);
 foreach(['page.twig','single.twig'] as $template){$html=Timber::compile($template,$ctx);$xp=$document($html);$check($xp->query('//main//section[contains(.,"Bottom fixture")]')->length===1,'Linked bottom inside main, rendered once in '.$template);$check($xp->query('//h1')->length===1,'Exactly one H1 in '.$template);}
 $ctx['hero_design']['hidden']=true;$xp=$document(Timber::compile('page.twig',$ctx));
 $check($xp->query('//h1')->length===1&&$xp->query('//header[contains(@class,"section-hero")]')->length===0,'Hidden visual hero retains one semantic H1');
 $website=wp_insert_post(['post_type'=>Blanco\WebsiteContent::TYPE,'post_status'=>'publish','post_title'=>'Presentation website fixture']);update_option('blanco_content_id',$website,false);
 update_field('field_blanco_geen_resultaten','No matching fixture',$website);
 update_field('field_blanco_niet_gevonden_titel','Custom missing fixture',$website);
 update_field('field_blanco_archiefteksten',[['berichttype'=>'blanco_present_test','titel'=>'Custom archive fixture','tekst'=>'<p>Custom introduction fixture</p>']],$website);
 $context=Blanco\Archive::context('blanco_present_test',[]);
 $check($context['archive_title']==='Custom archive fixture','Archive H1 follows editable content');
 $check($context['website_content']['geen_resultaten']==='No matching fixture','AJAX context includes editable empty-result message');
 $context['posts']=[];$context['total']=0;$html=Timber::compile('partials/archive-results.twig',$context);
 $check(str_contains($html,'No matching fixture'),'Empty result message rendered by the shared AJAX/native partial');
 $ctx=Timber::context();$ctx['website_content']=Blanco\WebsiteContent::data();$check(str_contains(Timber::compile('404.twig',$ctx),'Custom missing fixture'),'404 follows central content');
 echo "Blanco presentation: $checks independent checks passed.\n";
}finally{
 remove_filter('blanco_archive_config',$archive_config,10);
 if($id)wp_delete_post($id,true);if($website)wp_delete_post($website,true);if($old)update_option('blanco_content_id',$old,false);else delete_option('blanco_content_id');
}
