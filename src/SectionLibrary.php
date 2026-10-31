<?php

/** Reusable section content and page compositions, isolated to the current site. */
final class BlancoSectionLibrary {
    public const TYPE='blanco_sections';
    public const LAYOUT='bibliotheek';
    public const CAPABILITY='edit_blanco_templates';
    public static function enabled(): bool { return (bool)\Blanco\Theme::config()['modules']['templates']; }
    public function __construct() {
        add_action('init',[$this,'register'],22);
        foreach(['save_post','acf/save_post'] as $hook)add_action($hook,static function($id){
            if(!is_numeric($id)||get_post_type($id)!==self::TYPE)return;
            foreach(self::usage((int)$id) as $page)acf_flush_value_cache($page->ID,'stroken');
        },30);
        add_filter('map_meta_cap',[$this,'capability'],10,4);
        add_filter('acf/load_field_group',[$this,'group']);
        add_filter('acf/load_field/name=stroken',[$this,'layout'],5);
        add_filter('acf/fields/flexible_content/layout_title/name=stroken',[$this,'title'],20,4);
        add_filter('acf/fields/post_object/query/key=field_library_template',static function ($args) { $args['post_status']='publish'; $args['has_password']=false; return $args; });
        add_filter('acf/fields/post_object/query', static function ($args, $field) { if (!empty($field['skeletor_template_reference'])) { $args['post_status']='publish'; $args['has_password']=false; } return $args; },10,2);
        add_filter('acf/prepare_field', static function ($field) { return $field && !empty($field['skeletor_template_reference']) && !current_user_can(self::CAPABILITY) ? false : $field; });
        add_filter('acf/validate_value', [$this,'validate_reference'],10,3);
        add_filter('timber/context', [$this,'bottom_context']);
        add_filter('acf/format_value/name=stroken',[self::class,'expand'],5,1);
        add_filter('acf/update_value',[$this,'copy'],5,3);
        add_filter('acf/validate_value/name=stroken',[$this,'validate'],30,4);
        add_action('add_meta_boxes',[$this,'boxes'],10,2);
        add_action('admin_enqueue_scripts',[$this,'assets']);
        add_action('wp_ajax_skeletor_section_library',[$this,'save_template']);
        add_filter('pre_trash_post',[$this,'protect'],10,2);
        add_filter('pre_delete_post',[$this,'protect'],10,2);
        add_action('before_delete_post',static function($id){
            if(get_post_type($id)!==self::TYPE||!class_exists('BlancoSearch'))return;
            $used=self::usage($id);
            add_action('deleted_post',static function($deleted)use($id,$used){if((int)$deleted===(int)$id)foreach($used as $page)BlancoSearch::index($page->ID);});
        });
    }
    public function register(): void {
        register_post_type(self::TYPE,['labels'=>['name'=>'Sjablonen','singular_name'=>'Sjabloon','add_new_item'=>'Sjabloon maken','edit_item'=>'Sjabloon aanpassen'],'public'=>false,'show_ui'=>self::enabled(),'show_in_menu'=>self::enabled(),'menu_position'=>58,'menu_icon'=>'dashicons-layout','supports'=>['title','revisions'],'capabilities'=>array_fill_keys(['edit_post','read_post','delete_post','edit_posts','edit_others_posts','publish_posts','read_private_posts','delete_posts','delete_private_posts','delete_published_posts','delete_others_posts','edit_private_posts','edit_published_posts','create_posts'],self::CAPABILITY),'map_meta_cap'=>false]);
        register_post_meta(self::TYPE,'stroken',['type'=>'array','single'=>true,'revisions_enabled'=>true]);
    }
    public function group(array $group): array {
        if ($group['key']==='group_blanco_sections') $group['location'][]=[['param'=>'post_type','operator'=>'==','value'=>self::TYPE]];
        return $group;
    }
    public function capability(array $caps,string $cap,int $user_id,array $args): array {
        if($cap!==self::CAPABILITY) return $caps;
        return self::enabled()&&user_can($user_id,'edit_pages')?['exist']:['do_not_allow'];
    }
    public function title($title,$field,$layout,$index) {
        if($layout['name']!==self::LAYOUT) return $title;
        $id=(int)get_sub_field('library_template');
        $mode=get_sub_field('library_mode');
        return '<strong>Sjabloon</strong>'.($id?' | '.esc_html(get_the_title($id)):'').($mode==='copy'?' — bewerkbare stroken na opslaan':'');
    }
    public function layout(array $field): array {
        $field['layouts']['layout_skeletor_library']=['key'=>'layout_skeletor_library','name'=>self::LAYOUT,'label'=>'Sjabloon','display'=>'block','min'=>0,'max'=>0,'sub_fields'=>[
            ['key'=>'field_library_template','name'=>'library_template','label'=>'Sjabloon','type'=>'post_object','post_type'=>[self::TYPE],'return_format'=>'id','required'=>1,'ui'=>1,'wrapper'=>['width'=>'100']],
            ['key'=>'field_library_mode','name'=>'library_mode','label'=>'Gebruik','type'=>'select','choices'=>['linked'=>'Gekoppeld','copy'=>'Bewerkbare stroken na opslaan'],'default_value'=>'linked','instructions'=>'Een sjabloon kan één strook of een hele paginaopbouw bevatten. Een kopie wordt bij opslaan omgezet naar losse stroken.','wrapper'=>['width'=>'100','class'=>'skeletor-template-mode']]
        ]];
        foreach($field['layouts']['layout_skeletor_library']['sub_fields'] as &$control) {
            $control['parent']='layout_skeletor_library';
            $control=acf_get_valid_field($control);
            acf_add_local_field($control);
        }
        unset($control);
        return $field;
    }
    public static function available(array $names): array { return array_values(array_diff($names,[self::LAYOUT])); }
    public function validate_reference($valid, $value, $field) {
        if ($valid!==true || empty($field['skeletor_template_reference']) || !$value) return $valid;
        return is_scalar($value) && get_post_type(absint($value))===self::TYPE && get_post_status(absint($value))==='publish' && !post_password_required(absint($value)) ? true : 'Kies een gepubliceerd sjabloon.';
    }
    public static function bottom_sections(string $type,string $kind): array {
        $id=absint(\Blanco\Theme::config()['bottom_templates'][$kind][$type]??0);
        return self::expand([['acf_fc_layout'=>self::LAYOUT,'library_template'=>$id]]);
    }
    public function bottom_context(array $context): array {
        if(is_singular()&&!post_password_required())$context['bottom_sections']=self::bottom_sections(get_post_type(),'single');
        elseif(is_home()||is_post_type_archive())$context['bottom_sections']=self::bottom_sections(is_home()?'post':get_query_var('post_type'),'archive');
        return $context;
    }
    private static function id(array $row): int { return absint($row['library_template']??$row['field_library_template']??0); }
    public static function raw(int $id): array {
        $rows=get_field('stroken',$id,false)?:[];
        $field=acf_get_field('field_blanco_stroken');
        // ACF's unformatted subvalues use field keys; map them to names without resolving defaults.
        return self::names($rows,$field?:[]);
    }
    public static function names($value,array $field) {
        if (!is_array($value)) return $value;
        if (in_array($field['type']??'', ['flexible_content','repeater'],true)) {
            $rows=[];
            foreach($value as $row) {
                if(!is_array($row)) continue;
                $children=$field['sub_fields']??[];
                if(($field['type']??'')==='flexible_content') foreach($field['layouts']??[] as $layout) if($layout['name']===($row['acf_fc_layout']??'')) $children=$layout['sub_fields'];
                $rows[]=self::name_row($row,$children);
            }
            return $rows;
        }
        return $field['type']==='group'?self::name_row($value,$field['sub_fields']??[]):$value;
    }
    private static function name_row(array $row,array $fields): array {
        $out=isset($row['acf_fc_layout'])?['acf_fc_layout'=>$row['acf_fc_layout']]:[];
        foreach($fields as $child) {
            $key=$child['key']; $name=$child['name'];
            if(!$name) continue;
            if(array_key_exists($key,$row)||array_key_exists($name,$row)) $out[$name]=self::names(array_key_exists($key,$row)?$row[$key]:$row[$name],$child);
        }
        return $out;
    }
    public static function expand($rows,array $seen=[]): array {
        if(!is_array($rows)) return [];
        $out=[];
        foreach($rows as $row) {
            if(!is_array($row)) continue;
            if(($row['acf_fc_layout']??'')!==self::LAYOUT) { $out[]=$row; continue; }
            $id=self::id($row);
            if(!$id||isset($seen[$id])||count($seen)>=8||get_post_type($id)!==self::TYPE||get_post_status($id)!=='publish'||(string)get_post_field('post_password',$id)!=='') continue;
            // Request-local reuse, then the existing ACF format pipeline for images and defaults.
            $next=$seen; $next[$id]=true;
            $source=self::expand(self::raw($id),$next);
            $field=acf_get_field('field_blanco_stroken');
            if($field) $source=acf_format_value(self::keys($source,$field),$id,$field);
            $out=array_merge($out,$source);
        }
        return $out;
    }
    /** Snapshot linked compositions without resolving the receiving page's defaults. */
    public static function snapshot(array $rows, array $seen=[]): array {
        $out=[];
        foreach ($rows as $row) {
            if (($row['acf_fc_layout']??'')!==self::LAYOUT) { $out[]=$row; continue; }
            $id=self::id($row);
            if (!$id||isset($seen[$id])||count($seen)>=8||get_post_type($id)!==self::TYPE||get_post_status($id)!=='publish'||(string)get_post_field('post_password',$id)!=='') continue;
            $next=$seen; $next[$id]=true;
            $out=array_merge($out,self::snapshot(self::raw($id),$next));
        }
        return $out;
    }
    public static function keys($value,array $field) {
        if(!is_array($value)) return $value;
        if(in_array($field['type']??'', ['flexible_content','repeater'],true)) {
            $out=[];
            foreach($value as $row) {
                $children=$field['sub_fields']??[];
                if(($field['type']??'')==='flexible_content') foreach($field['layouts']??[] as $layout) if($layout['name']===($row['acf_fc_layout']??'')) $children=$layout['sub_fields'];
                $out[]=self::key_row($row,$children);
            }
            return $out;
        }
        return ($field['type']??'')==='group'?self::key_row($value,$field['sub_fields']??[]):$value;
    }
    private static function key_row(array $row,array $fields): array {
        $out=isset($row['acf_fc_layout'])?['acf_fc_layout'=>$row['acf_fc_layout']]:[];
        foreach($fields as $child) {
            if(!$child['name']) continue;
            if(array_key_exists($child['name'],$row)||array_key_exists($child['key'],$row)) $out[$child['key']]=self::keys(array_key_exists($child['name'],$row)?$row[$child['name']]:$row[$child['key']],$child);
        }
        return $out;
    }
    public function copy($rows,$id,$field) {
        if(($field['_name']??$field['name'])!=='stroken') return $rows;
        if(!is_array($rows)) return [];
        $out=[];
        foreach($rows as $row) {
            if(($row['acf_fc_layout']??'')===self::LAYOUT&&($row['library_mode']??$row['field_library_mode']??'linked')==='copy') $out=array_merge($out,self::keys(self::snapshot([['acf_fc_layout'=>self::LAYOUT,'library_template'=>self::id($row)]]),$field));
            else $out[]=$row;
        }
        return $out;
    }
    public function validate($valid,$rows,$field,$input) {
        if($valid!==true||!is_array($rows)) return $valid;
        $id=absint($_POST['post_ID']??acf_get_form_data('post_id'));
        $existing=[];
        if(!current_user_can(self::CAPABILITY)) foreach(self::raw($id) as $saved) {
            if(($saved['acf_fc_layout']??'')===self::LAYOUT) { $key=self::id($saved); $existing[$key]=($existing[$key]??0)+1; }
        }
        foreach($rows as $row) {
            if(!is_array($row)||($row['acf_fc_layout']??'')!==self::LAYOUT) continue;
            if(get_post_type($id)===self::TYPE) return 'Sjablonen bevatten gewone stroken. Voeg geen ander sjabloon toe.';
            $template=self::id($row);
            if(get_post_type($template)!==self::TYPE||get_post_status($template)!=='publish'||(string)get_post_field('post_password',$template)!=='') return 'Kies een gepubliceerd sjabloon.';
            $mode=$row['library_mode']??$row['field_library_mode']??'linked';
            if(!in_array($mode,['linked','copy'],true)) return 'Kies Gekoppeld of Bewerkbare stroken.';
            if(!current_user_can(self::CAPABILITY)) {
                if($mode!=='linked'||empty($existing[$template])) return 'Sjablonen toevoegen is uitgeschakeld voor deze website of gebruiker.';
                $existing[$template]--;
            }
        }
        return true;
    }
    public static function usage(int $id): array {
        global $wpdb;
        $ids=$wpdb->get_col($wpdb->prepare("SELECT DISTINCT p.ID FROM {$wpdb->posts} p JOIN {$wpdb->postmeta} m ON m.post_id=p.ID WHERE m.meta_key LIKE %s AND m.meta_value=%s AND p.post_status NOT IN ('trash','inherit','auto-draft')",$wpdb->esc_like('stroken_').'%'.$wpdb->esc_like('_library_template'),(string)$id));
        return $ids?get_posts(['post__in'=>array_map('intval',$ids),'post_type'=>'any','post_status'=>['publish','draft','pending','private'],'numberposts'=>-1]):[];
    }
    public static function settings_usage(int $id): array {
        $used=[];
        foreach(\Blanco\Theme::config()['bottom_templates']??[] as $kind=>$types)foreach($types as $type=>$template)if((int)$template===$id)$used[]=['label'=>$type.' — '.$kind,'url'=>''];
        return $used;
    }
    public function protect($check,$post) {
        if($post->post_type===self::TYPE&&(self::usage($post->ID)||self::settings_usage($post->ID))) { if(is_admin()) wp_die('Dit sjabloon wordt nog gebruikt. Verwijder eerst de koppelingen op pagina’s of bij de berichttype-instellingen.'); return false; }
        return $check;
    }
    public function boxes($type,$post): void {
        if(!current_user_can(self::CAPABILITY)||!$post||!current_user_can('edit_post',$post->ID)||!acf_get_field('field_blanco_stroken')) return;
        if($type===self::TYPE) add_meta_box('skeletor-library-usage','Gebruik op de website',[$this,'usage_box'],$type,'side');
        elseif(in_array($type,array_merge(['page'],array_keys(\Blanco\Content::types())),true)) add_meta_box('skeletor-library-save','Opslaan als sjabloon',[$this,'save_box'],$type,'side');
    }
    public function usage_box($post): void {
        $used=self::usage($post->ID);
        $settings=self::settings_usage($post->ID);
        if(!$used&&!$settings) echo '<p>Dit sjabloon is nog nergens gekoppeld.</p>';
        foreach($used as $page) echo '<p><a href="'.esc_url(get_edit_post_link($page->ID)).'">'.esc_html($page->post_title).'</a></p>';
        foreach($settings as $setting) echo '<p>'.esc_html($setting['label']).'</p>';
        echo '<p>Een wijziging werkt door op alle gekoppelde pagina’s. Zelfstandige kopieën veranderen niet mee.</p>';
    }
    public function save_box($post): void {
        echo '<p>Sla de pagina eerst op. Daarna kun je de opgeslagen opbouw of één strook bewaren.</p><label for="library-title">Sjabloonnaam</label><input id="library-title" class="widefat" type="text"><p><label for="library-row">Inhoud</label><select id="library-row" class="widefat"><option value="all">Hele paginaopbouw</option>';
        foreach(self::raw($post->ID) as $i=>$row) if($row['acf_fc_layout']!==self::LAYOUT) echo '<option value="'.(int)$i.'">Strook '.($i+1).' — '.esc_html($row['titel']??$row['acf_fc_layout']).'</option>';
        echo '</select></p><button type="button" class="button" data-save-library="'.(int)$post->ID.'">Sjabloon bewaren</button><p data-library-message role="status"></p>';
    }
    public function assets(): void {
        if(!self::enabled()) return;
        if(!current_user_can('edit_posts')&&!current_user_can('edit_pages')) return;
        wp_enqueue_script('skeletor-library',get_template_directory_uri().'/assets/js/admin/section-library.js',['acf-pro-input','jquery'],filemtime(__DIR__.'/../assets/js/admin/section-library.js'),true);
        $templates=current_user_can(self::CAPABILITY)?get_posts(['post_type'=>self::TYPE,'post_status'=>'publish','has_password'=>false,'numberposts'=>-1,'orderby'=>'title','order'=>'ASC']):[];
        $choices=array_map(static fn($template)=>['id'=>$template->ID,'title'=>$template->post_title,'editUrl'=>get_edit_post_link($template->ID,'raw')],$templates);
        wp_localize_script('skeletor-library','skeletorLibrary',['url'=>admin_url('admin-ajax.php'),'nonce'=>wp_create_nonce('skeletor_section_library'),'canAdd'=>!empty($choices)&&get_current_screen() && get_current_screen()->post_type!==self::TYPE,'templates'=>$choices]);
        $css='/assets/css/admin/section-library.css';
        wp_enqueue_style('skeletor-library',get_template_directory_uri().$css,[],filemtime(get_template_directory().$css));
    }
    public function save_template(): void {
        check_ajax_referer('skeletor_section_library','nonce');
        $id=absint($_POST['id']??0);
        if(!current_user_can(self::CAPABILITY)||!current_user_can('edit_post',$id)) wp_send_json_error(['message'=>'Geen toegang.'],403);
        $rows=self::raw($id); $selection=$_POST['row']??'all';
        if($selection!=='all') $rows=isset($rows[absint($selection)])?[$rows[absint($selection)]]:[];
        $rows=self::snapshot($rows);
        $title=sanitize_text_field(wp_unslash($_POST['title']??''));
        if(!$rows||!$title) wp_send_json_error(['message'=>'Vul een naam in en kies een opgeslagen strook of paginaopbouw.'],400);
        $template=wp_insert_post(['post_type'=>self::TYPE,'post_title'=>$title,'post_status'=>'publish'],true);
        if(is_wp_error($template)) wp_send_json_error(['message'=>'Opslaan is mislukt.'],500);
        update_field('field_blanco_stroken',$rows,$template);
        wp_send_json_success(['message'=>'Sjabloon bewaard. Gebruik Sjabloon toevoegen op een pagina.','url'=>get_edit_post_link($template,'raw')]);
    }
}
