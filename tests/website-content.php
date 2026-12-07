<?php
/** Run through wp eval-file. Fixtures are isolated from the real content document. */
use Blanco\WebsiteContent;
$checks=0;$users=[];$old_user=get_current_user_id();$old_id=get_option('blanco_content_id',null);$fixture=0;$old_post=$_POST;$old_get=$_GET;
$check=static function($ok,$label)use(&$checks){if(!$ok)throw new RuntimeException($label);$checks++;};
$bars=static function($config){$config['modules']['bars']=true;return $config;};
try {
    foreach(['administrator','editor','author','subscriber'] as $role){
        $id=wp_insert_user(['user_login'=>'blanco-content-test-'.wp_generate_password(10,false),'user_pass'=>wp_generate_password(32),'role'=>$role]);
        if(is_wp_error($id))throw new RuntimeException($id->get_error_message());$users[$role]=$id;
    }
    wp_set_current_user($users['administrator']);
    $fixture=wp_insert_post(['post_type'=>WebsiteContent::TYPE,'post_status'=>'publish','post_title'=>'Temporary content test','post_author'=>$users['administrator']]);
    update_option('blanco_content_id',$fixture,false);
    update_field('field_blanco_meldingen',[['text'=>'Keep disabled message','link'=>false]],$fixture);
    $areas=WebsiteContent::active_areas();
    $check(array_keys($areas)===['contact','pages','notfound'],'Only active, ordered areas');
    $fields=[];foreach($areas as $area)$fields+=$area['fields'];
    $check(count($fields)===14 && isset($fields['field_koch_footer_tekst'],$fields['field_koch_footer_kvk'],$fields['field_koch_footer_cta_tekst']),'Explicit Koch content allowlist includes the three footer copy fields');
    $check(!isset($fields['field_koch_footer_link']),'The old footer link is no longer editable in Website-inhoud');
    $legacyLink = ['url'=>'https://example.com/offerte/', 'title'=>'Offerteaanvraag', 'target'=>''];
    update_post_meta($fixture, 'footer_link', $legacyLink);
    $check(WebsiteContent::legacy_footer_links() === [$legacyLink],'An unassigned takeover footer keeps the stored link');
    $mapField=$areas['pages']['fields']['field_koch_offertekaart']??[];
    $check(($mapField['type']??'')==='image' && ($mapField['return_format']??'')==='id','Shared offer map is an editable attachment in general content');
    $values=['field_blanco_telefoon'=>'012 345 6789','field_blanco_email'=>'example@example.com','field_blanco_niet_gevonden_titel'=>'Find your way','field_blanco_socials'=>[['field_blanco_social_naam'=>'Example','field_blanco_social_url'=>'https://example.com/']],
        'field_koch_footer_tekst'=>'About the office','field_koch_footer_cta_tekst'=>'Book an appointment','field_koch_footer_kvk'=>'12345678'];
    WebsiteContent::store($values);
    $data=WebsiteContent::data();
    $check($data['telefoon_uri']==='0123456789' && $data['email']==='example@example.com','Existing frontend data interface');
    $check($data['niet_gevonden_titel']==='Find your way' && $data['socials'][0]['naam']==='Example','Save multiple tabs and repeater together');
    $check($data['footer_tekst']==='About the office' && $data['footer_cta_tekst']==='Book an appointment' && $data['footer_kvk']==='12345678','Separate footer copy, CTA and registration number');
    $check($data['meldingen'][0]['text']==='Keep disabled message','Hidden module values preserved');
    $check(!WebsiteContent::valid_payload(['field_design_color'=>'red'],$fields),'Unknown top-level key rejected');
    $check(!WebsiteContent::valid_payload(['field_blanco_socials'=>[['field_design_color'=>'red']]],$fields),'Unknown nested key rejected');
    $check(!WebsiteContent::valid_payload(['field_blanco_socials'=>['invalid row']],$fields),'Malformed repeater row rejected');
    try{WebsiteContent::store(['field_blanco_telefoon'=>'Changed','field_design_color'=>'red']);$check(false,'Reject forged submission');}catch(RuntimeException $e){$check(get_field('telefoon',$fixture)==='012 345 6789','No partial write on unknown key');}
    try{WebsiteContent::store(['field_blanco_meldingen'=>[]]);$check(false,'Reject disabled module');}catch(RuntimeException $e){$check(get_field('meldingen',$fixture)[0]['text']==='Keep disabled message','Reject disabled field before writes');}
    add_filter('blanco_config',$bars);
    $check(isset(WebsiteContent::active_areas()['header']),'Enabled module has its own tab');
    WebsiteContent::store(['field_blanco_meldingen'=>[['field_blanco_melding_tekst'=>'Visible message','field_blanco_melding_link'=>['url'=>'https://example.com/','title'=>'Read more','target'=>'']]]]);
    $check(get_field('meldingen',$fixture)[0]['text']==='Visible message','Enabled module save uses existing fields');
    remove_filter('blanco_config',$bars);
    foreach(['editor'=>true,'author'=>false,'subscriber'=>false] as $role=>$allowed){
        wp_set_current_user($users[$role]);$saved=false;
        try{WebsiteContent::store(['field_blanco_geen_resultaten'=>'Empty']);$saved=true;}catch(RuntimeException $e){}
        $check($saved===$allowed,'Role access '.$role);
    }
    wp_set_current_user($users['administrator']);
    $_GET=['page'=>WebsiteContent::SLUG,'tab'=>'notfound'];
    ob_start();WebsiteContent::screen();$html=ob_get_clean();
    $check(substr_count($html,'role="tab"')===3 && str_contains($html,'swc-savebar'),'Original tabs and sticky savebar');
    $check(str_contains($html,'<details class="swc-field-group">') && str_contains($html,'acf[field_blanco_telefoon]'),'Collapsible groups contain real editable fields');
    $check(str_contains($html,'name="_wpnonce"') && str_contains($html,'value="blanco_save_content"'),'Nonce and dedicated save handler');
    $check(!str_contains($html,'Inhoud aanpassen'),'No intermediate generic editor');
    $check((bool)preg_match('/id="swc-panel-notfound"[^>]*aria-labelledby="swc-tab-notfound">/',$html),'Selected tab roundtrips');
    echo "Website content: $checks checks passed.\n";
} finally {
    remove_filter('blanco_config',$bars);$_POST=$old_post;$_GET=$old_get;
    if($old_id===null)delete_option('blanco_content_id');else update_option('blanco_content_id',$old_id,false);
    if($fixture)wp_delete_post($fixture,true);
    require_once ABSPATH.'wp-admin/includes/user.php';
    foreach($users as $id)wp_delete_user($id);
    wp_set_current_user($old_user);
}
