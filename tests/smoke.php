<?php
/** wp eval-file tests/smoke.php. Self-contained: no demo pages/menu IDs required. */
use Blanco\Components;
use Timber\Timber;
$_SERVER['SERVER_NAME']=wp_parse_url(home_url(),PHP_URL_HOST);
$checks=0;$attachment=0;$page=0;
$check=static function($condition,$label)use(&$checks){if(!$condition)throw new RuntimeException($label);$checks++;};
try {
 $check(realpath(get_template_directory())===realpath(dirname(__DIR__)),'Geteste themamap is actief');
 global $wpdb;
 $duplicateGroups = $wpdb->get_col(
     "SELECT post_name FROM {$wpdb->posts}
      WHERE post_type = 'acf-field-group' AND post_status NOT IN ('trash', 'auto-draft') AND post_name <> ''
      GROUP BY post_name HAVING COUNT(*) > 1 ORDER BY post_name"
 );
 $check($duplicateGroups === [] && $wpdb->last_error === '', 'Dubbele ACF-veldgroepsleutels: ' . implode(', ', $duplicateGroups));
 $field=acf_get_field('field_blanco_stroken');
 $check($field && !array_diff(Blanco\Theme::config()['sections'],array_column($field['layouts'],'name')),'Configured section schema available');
 $check(Components::button(null)===''&&Components::image(null)===''&&Components::swiper([])==='','Empty components render nothing');
 $link=Components::button(['url'=>'https://example.com/?q=\'"','title'=>'<script>alert(1)</script>','target'=>'_blank']);
 $check(!str_contains($link,'<script>')&&str_contains($link,'noopener'),'Button escaping and target protection');
 $check(Components::button(['url'=>'javascript:alert(1)','title'=>'Unsafe'])==='','Unsafe URL rejected');
 $check(count(acf_get_options_pages()?:[])===0,'No theme options page');
 $link=Components::button(['url'=>'https://example.com/?a=1&b=2','title'=>'Query']);
 $check(str_contains($link,'?a=1&amp;b=2')&&!str_contains($link,'amp;#038'),'Query parameters escaped once');
 require_once ABSPATH.'wp-admin/includes/file.php';require_once ABSPATH.'wp-admin/includes/media.php';require_once ABSPATH.'wp-admin/includes/image.php';
 $temp=wp_tempnam('blanco-render.png');$im=imagecreatetruecolor(96,64);imagefill($im,0,0,imagecolorallocate($im,120,140,180));imagepng($im,$temp);imagedestroy($im);
 $attachment=media_handle_sideload(['name'=>'blanco-render.png','tmp_name'=>$temp],0);if(is_wp_error($attachment))throw new RuntimeException($attachment->get_error_message());
 update_post_meta($attachment,'_wp_attachment_image_alt','Temporary render fixture');
 wp_update_post(['ID'=>$attachment,'post_excerpt'=>'<Caption fixture>']);
 $rich=Components::image($attachment,['object_fit'=>'contain','ratio'=>'1x1','show_caption'=>true,'caption_position'=>'below-right','popup'=>true]);
 $check(str_contains($rich,'aspect-ratio:1/1')&&str_contains($rich,'<figcaption')&&str_contains($rich,'&lt;Caption fixture&gt;')&&str_contains($rich,'aria-label='),'Contained image, escaped caption and named lightbox');
 $onlyImage=Timber::compile('sections.twig',['sections'=>[['acf_fc_layout'=>'tekst_beeld','afbeelding'=>$attachment]]]);
 $check(str_contains($onlyImage,'<img')&&!str_contains($onlyImage,'section-intro'),'Image-only strip has no empty text column');
 $leftImage=Timber::compile('sections.twig',['sections'=>[['acf_fc_layout'=>'tekst_beeld','titel'=>'Media','afbeelding'=>$attachment,'beeldpositie'=>'left']]]);
 $check(str_contains($leftImage,'order-lg-1')&&str_contains($leftImage,'<figcaption>&lt;Caption fixture&gt;</figcaption>'),'Text with image retains explicit placement and escapes the media caption');
 $imageCard=Timber::compile('card.twig',['item'=>['afbeelding'=>$attachment]]);
 $check(str_contains($imageCard,'<img')&&!str_contains($imageCard,'card-body'),'Image-only card has no empty padded body');
 $landscape=Components::image($attachment,['class'=>'card-img-top']);
 $check(str_contains($landscape,'img-fluid card-img-top')&&str_contains($landscape,'aspect-ratio:3/2')&&str_contains($landscape,'object-fit:cover'),'Card class retains responsive sizing and 3:2 box');
 $portrait=Components::image($attachment,['ratio'=>'3x4']);
 $check(str_contains($portrait,'aspect-ratio:3/4')&&isset(BlancoImageRatios::definitions()['3x4']),'Portrait 3:4 shares crop definitions and display ratio');
 $item=['titel'=>'Card','tekst'=>'Text','afbeelding'=>$attachment,'link'=>['url'=>home_url('/'),'title'=>'Home','target'=>'']];
 $sections=[
  ['acf_fc_layout'=>'tekst','titel'=>'Text','tekst'=>'<p>Body</p>'],
  ['acf_fc_layout'=>'tekst_beeld','titel'=>'Media','tekst'=>'<p>Body</p>','afbeelding'=>$attachment],
  ['acf_fc_layout'=>'accordion','titel'=>'Questions','items'=>[['titel'=>'Question','tekst'=>'<p>Answer</p>']]],
  ['acf_fc_layout'=>'koch_cta','titel'=>'Action','link'=>$item['link']],
 ];
 $html=Timber::compile('sections.twig',['sections'=>$sections]);
 foreach(['tekst','tekst_beeld','accordion','koch_cta']as$layout)$check(str_contains($html,'section-'.$layout),'Render '.$layout);
 $html.=Components::swiper([$item,$item,$item,$item]).Components::swiper([$item]);
 $check(substr_count($html,'data-swiper-id=')===2,'Independent sliders');
 preg_match_all('/\bid="([^"]+)"/',$html,$ids);$check(count($ids[1])===count(array_unique($ids[1])),'Unique component IDs');
 $check(str_contains($html,'srcset=')&&str_contains($html,'width=')&&str_contains($html,'alt='),'Responsive image attributes');
 $page=wp_insert_post(['post_type'=>'page','post_status'=>'draft','post_title'=>'Blanco temporary render fixture','post_content'=>'<p>Fixture body</p>']);
 $context=Timber::context();$context['post']=Timber::get_post($page);$context['sections']=$sections;
 foreach(['page.twig','single.twig']as$template){$render=Timber::compile($template,$context);$check(substr_count($render,'<h1')===1&&str_contains($render,'</html>'),'Full '.$template);}
 $check(str_contains(Timber::compile('404.twig',Timber::context()),esc_html(Blanco\WebsiteContent::data()['niet_gevonden_titel'] ?: Blanco\WebsiteContent::NOT_FOUND_TITLE)),'404 template');
 $items=[['id'=>90001,'title'=>'Parent','link'=>home_url('/'),'classes'=>[],'children'=>[['id'=>90002,'title'=>'Child','link'=>home_url('/'),'classes'=>[],'children'=>[],'menu_item_parent'=>90001]]]];
 foreach(['mega_dropdown'=>'data-dropdown-panel','normal'=>'data-bs-toggle="dropdown"','takeover'=>'data-takeover-menu']as$mode=>$marker){
  $ctx=array_merge($context,['header_menu_mode'=>$mode,'header_menu'=>['items'=>$items],'takeover_primary_menu'=>['items'=>$items],'takeover_secondary_menus'=>[]]);
  $check(str_contains(Timber::compile('header.twig',$ctx),$marker),'Menu variant '.$mode);
 }
 $megaHtml=Timber::compile('header.twig',array_merge($context,['header_menu_mode'=>'mega_dropdown','header_menu'=>['items'=>$items]]));
 $doc=new DOMDocument();@$doc->loadHTML($megaHtml);$xpath=new DOMXPath($doc);
 $check($xpath->query('//*[contains(concat(" ",normalize-space(@class)," ")," mega-dropdown-panel ")]')->length>0&&$xpath->query('//*[contains(concat(" ",normalize-space(@class)," ")," dropdown-menu ")]')->length===0,'Custom mega panels remain outside Bootstrap dropdown key delegation');
 echo "Blanco smoke: $checks render checks passed without demo-page dependencies.\n";
} finally {
 if($page)wp_delete_post($page,true);
 if(is_int($attachment)&&$attachment)wp_delete_attachment($attachment,true);
}
