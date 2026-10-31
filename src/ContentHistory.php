<?php
namespace Blanco;

/** Private, field-scoped history adapted from Skeletor to Blanco's content document. */
final class ContentHistory {
    public const TYPE='blanco_history';
    public const SLUG='blanco-history';
    public function __construct(){
        add_action('init',static function(){register_post_type(self::TYPE,['public'=>false,'show_ui'=>false,'supports'=>['title'],'rewrite'=>false,'query_var'=>false,'capabilities'=>['create_posts'=>'do_not_allow']]);});
        add_action('admin_menu',static function(){add_submenu_page(WebsiteContent::SLUG,'Wijzigingsgeschiedenis','Geschiedenis','edit_pages',self::SLUG,[self::class,'screen']);});
        add_action('before_delete_post',static function($id){
            if(get_post_type($id)!==WebsiteContent::TYPE)return;
            foreach(get_posts(['post_type'=>self::TYPE,'post_status'=>'any','numberposts'=>-1,'meta_key'=>'_blanco_document','meta_value'=>$id,'fields'=>'ids']) as $entry)wp_delete_post($entry,true);
        });
        add_action('admin_post_blanco_history_restore',[self::class,'handler']);
    }
    public static function fields(): array {
        $fields=[];foreach(WebsiteContent::active_areas() as $area)$fields+=$area['fields'];return $fields;
    }
    public static function snapshot(array $keys,int $id): array {
        $values=[];foreach($keys as $key)$values[$key]=get_field($key,$id,false);return $values;
    }
    public static function record(int $document,array $before,array $after): int {
        $changes=[];$fields=self::fields();
        foreach($before as $key=>$value)if($value!==$after[$key])$changes[$key]=['label'=>$fields[$key]['label'],'before'=>$value,'after'=>$after[$key]];
        if(!$changes)return 0;
        $entry=wp_insert_post(['post_type'=>self::TYPE,'post_status'=>'private','post_author'=>get_current_user_id(),'post_title'=>count($changes).' gewijzigde velden'],true);
        if(is_wp_error($entry)||!$entry)throw new \RuntimeException('De wijzigingsgeschiedenis kon niet worden opgeslagen.');
        update_post_meta($entry,'_blanco_document',$document);
        update_post_meta($entry,'_blanco_changes',$changes);
        return (int)$entry;
    }
    public static function allowed(int $entry): bool {
        $id=WebsiteContent::id();$changes=get_post_meta($entry,'_blanco_changes',true);
        if(!current_user_can('edit_pages') || !$id || !current_user_can('edit_post',$id) || get_post_type($entry)!==self::TYPE || (int)get_post_meta($entry,'_blanco_document',true)!==$id || !is_array($changes) || !$changes)return false;
        $fields=self::fields();
        foreach($changes as $key=>$change)if(!isset($fields[$key]) || !is_array($change) || !array_key_exists('before',$change) || !array_key_exists('after',$change))return false;
        foreach($changes as $key=>$change)if(!WebsiteContent::valid_payload([$key=>$change['before']],$fields)||!WebsiteContent::valid_payload([$key=>$change['after']],$fields))return false;
        return true;
    }
    /** Reject removed choices and nested fields before any write. */
    public static function valid_values(array $values,array $fields): bool {
        if(!WebsiteContent::valid_payload($values,$fields))return false;
        foreach($values as $key=>$value){
            $field=$fields[$key];
            if(in_array($field['type'],['select','radio','button_group','checkbox'],true))foreach((array)$value as $choice)if($choice!==null && $choice!=='' && $choice!==false && !array_key_exists((string)$choice,$field['choices']??[]))return false;
            if(in_array($field['type'],['repeater','group'],true) && is_array($value)){
                $children=array_column($field['sub_fields']??[],null,'key');
                foreach($field['type']==='group'?[$value]:$value as $row)if(!is_array($row)||!self::valid_values($row,$children))return false;
            }
        }
        return true;
    }
    public static function restore(int $entry): void {
        if(!self::allowed($entry))throw new \RuntimeException('Deze wijziging bevat inhoud die je niet mag herstellen of niet meer beschikbaar is.');
        $changes=get_post_meta($entry,'_blanco_changes',true);$values=[];
        foreach($changes as $key=>$change){
            if(get_field($key,WebsiteContent::id(),false)!==$change['after'])throw new \RuntimeException('Een waarde is inmiddels opnieuw aangepast. Bekijk eerst de recentere wijzigingen.');
            $values[$key]=$change['before'];
        }
        if(!self::valid_values($values,self::fields()))throw new \RuntimeException('Een eerder veld of een eerdere keuze is niet meer beschikbaar. Herstel is niet uitgevoerd.');
        acf_reset_validation_errors();
        acf_validate_values($values,'acf');
        if(acf_get_validation_errors())throw new \RuntimeException('De eerdere inhoud voldoet niet meer aan de huidige veldvalidatie. Herstel is niet uitgevoerd.');
        WebsiteContent::store($values);
    }
    public static function handler(): void {
        if(!current_user_can('edit_pages'))wp_die('Geen toegang.','',['response'=>403]);
        $id=absint($_POST['history_id']??0);check_admin_referer('blanco_history_'.$id);
        try{self::restore($id);}catch(\Throwable $error){wp_die(esc_html($error->getMessage()),'Herstellen niet uitgevoerd',['response'=>409,'back_link'=>true]);}
        wp_safe_redirect(admin_url('admin.php?page='.self::SLUG.'&restored=1'));exit;
    }
    public static function screen(): void {
        if(!current_user_can('edit_pages'))wp_die('Geen toegang.','',['response'=>403]);
        echo '<div class="wrap"><h1>Wijzigingsgeschiedenis</h1><p>Bekijk wie algemene website-inhoud heeft aangepast. De laatste 100 wijzigingen worden getoond; oudere geschiedenis blijft bewaard. Herstel zet alle velden uit één wijziging samen terug en stopt wanneer die inmiddels opnieuw zijn aangepast.</p>';
        if(isset($_GET['restored']))echo '<div class="notice notice-success"><p>De vorige waarden zijn hersteld.</p></div>';
        $entries=get_posts(['post_type'=>self::TYPE,'post_status'=>'private','numberposts'=>100,'orderby'=>'ID','order'=>'DESC','meta_key'=>'_blanco_document','meta_value'=>WebsiteContent::id()]);$visible=0;
        foreach($entries as $entry){
            if(!self::allowed($entry->ID))continue;$visible++;
            $changes=get_post_meta($entry->ID,'_blanco_changes',true);$user=get_userdata($entry->post_author);
            echo '<details class="postbox" style="padding:16px"><summary>'.esc_html(get_the_date('j F Y H:i',$entry).' — '.($user->display_name??'Onbekende gebruiker').' — '.count($changes).(count($changes)===1?' gewijzigd veld':' gewijzigde velden')).'</summary>';
            foreach($changes as $change){
                echo '<h3>'.esc_html($change['label']).'</h3>';
                $before=wp_json_encode($change['before'],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);$after=wp_json_encode($change['after'],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
                echo wp_text_diff($before,$after,['title_left'=>'Voor de wijziging','title_right'=>'Na de wijziging']);
            }
            echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'"><input type="hidden" name="action" value="blanco_history_restore"><input type="hidden" name="history_id" value="'.(int)$entry->ID.'">';wp_nonce_field('blanco_history_'.$entry->ID);
            echo '<p><button type="submit" class="button">Deze wijziging terugdraaien</button></p></form></details>';
        }
        if(!$visible)echo '<p>Er zijn nog geen wijzigingen beschikbaar. Nieuwe opgeslagen wijzigingen verschijnen hier.</p>';
        echo '</div>';
    }
}
