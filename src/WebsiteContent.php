<?php
namespace Blanco;

/** Skeletor's client editor, backed by Blanco's existing private content document. */
final class WebsiteContent {
    public const TYPE = 'blanco_content';
    public const SLUG = 'blanco-content';
    public const NOT_FOUND_TITLE = 'Je bent beland op een pagina die niet bestaat.';
    public const NOT_FOUND_LINK_TITLE = 'Ga terug naar de homepage';
    public const AREAS = ['contact'=>'Contact & sociale media','header'=>'Bovenaan de website','pages'=>'Algemene teksten','notfound'=>'404-pagina'];
    private const HELP = [
        'contact'=>'Deze gegevens worden gebruikt waar je website contactinformatie toont, bijvoorbeeld onderaan de pagina. Houd ze actueel zodat bezoekers je kunnen bereiken.',
        'header'=>'Hier pas je de berichten en links in de bovenste balk van je website aan. Houd berichten kort, zodat ze ook op een telefoon goed te lezen zijn.',
        'pages'=>'Deze teksten worden automatisch op meerdere plekken gebruikt. Hieronder staan de algemene meldingen en introducties voor overzichtspagina’s.',
        'notfound'=>'Pas de titel en link aan die bezoekers zien bij een onbekend webadres.',
    ];
    private const FIELDS = [
        'footer_tekst'=>['contact','Footer','Tekst onder het logo',''],
        'footer_kvk'=>['contact','Footer','KvK-nummer',''],
        'footer_cta_tekst'=>['contact','Footer','Tekst in de actiebalk',''],
        'adres'=>['contact','Contactgegevens','Adres','Schrijf straat en huisnummer op de eerste regel en postcode en plaats op de volgende regel.'],
        'telefoon'=>['contact','Contactgegevens','Telefoonnummer','Vul het nummer in waarop bezoekers je kunnen bereiken, inclusief netnummer.'],
        'email'=>['contact','Contactgegevens','E-mailadres','Gebruik het e-mailadres voor vragen van bezoekers.'],
        'socials'=>['contact','Sociale media','Sociale media','Voeg per kanaal de volledige link naar je eigen profiel toe. Versleep de profielen om de volgorde te veranderen.'],
        'meldingen'=>['header','Berichten','Berichten in de bovenste balk','Houd berichten kort. Voeg alleen een link toe wanneer de bezoeker ergens verder kan lezen.'],
        'geen_resultaten'=>['pages','Algemene meldingen','Melding bij geen resultaten','Verschijnt als een overzicht of filter geen passende items vindt. Leeg laten gebruikt de standaardmelding.'],
        'gerelateerde_titel'=>['pages','Algemene meldingen','Titel boven gerelateerde berichten','De kop boven gerelateerde inhoud bij een artikel. Leeg laten gebruikt de standaardtitel.'],
        'archiefteksten'=>['pages','Overzichtspagina’s','Introducties voor overzichten','Kies per overzicht het berichttype en vul de titel en introductie in. Gebruik ieder berichttype één keer.'],
        'offertekaart'=>['pages','Aanvraagformulier','Kaartafbeelding','Deze afbeelding verschijnt bij alle aanvraagformulieren.'],
        'niet_gevonden_titel'=>['notfound','Pagina niet gevonden','Titel','Leeg laten gebruikt de titel uit het ontwerp.'],
        'niet_gevonden_tekst'=>['notfound','Pagina niet gevonden','Toelichting (optioneel)',''],
        'niet_gevonden_link'=>['notfound','Pagina niet gevonden','Link','Standaard staat hier ‘' . self::NOT_FOUND_LINK_TITLE . '’.'],
    ];

    public function __construct() {
        add_action('init', static function() {
            register_post_type(self::TYPE, ['labels'=>['name'=>'Website-inhoud','singular_name'=>'Website-inhoud'],'public'=>false,'show_ui'=>true,'show_in_menu'=>false,'supports'=>['title','revisions'],'capability_type'=>'page','map_meta_cap'=>true]);
        });
        add_action('admin_menu', [$this,'menu']);
        add_action('admin_post_blanco_save_content', [$this,'save']);
        add_action('load-post.php', static function() {
            $id = (int)($_GET['post'] ?? 0);
            if ($id && $id === self::id() && get_post_type($id) === self::TYPE && ($_GET['action'] ?? 'edit') === 'edit' && current_user_can('edit_post',$id)) {
                wp_safe_redirect(admin_url('admin.php?page='.self::SLUG)); exit;
            }
        });
        add_filter('timber/context', static function($context) {
            $context['website_content']=self::data();
            $context['not_found_title']=self::NOT_FOUND_TITLE;
            $context['not_found_link']=['url'=>home_url('/'),'title'=>self::NOT_FOUND_LINK_TITLE];
            return $context;
        });
    }

    public function menu(): void {
        $hook=add_menu_page('Website-inhoud','Website-inhoud','edit_pages',self::SLUG,[self::class,'screen'],'dashicons-edit-page',59);
        add_action('load-'.$hook, [$this,'enqueue']);
    }

    public function enqueue(): void {
        acf_enqueue_scripts(['uploader'=>true]);
        wp_enqueue_style('acf-input');
        foreach (['css','js'] as $type) {
            $path='/assets/'.$type.'/admin/website-content.'.$type;
            $url=get_template_directory_uri().$path;
            $version=filemtime(get_template_directory().$path);
            if ($type==='css') wp_enqueue_style('blanco-website-content',$url,['acf-input'],$version);
            else wp_enqueue_script('blanco-website-content',$url,['acf-input'],$version,true);
        }
    }

    public static function id(): int {return (int)get_option('blanco_content_id',0);}

    private static function ensure_id(): int {
        $id=self::id();
        if (!$id || get_post_type($id)!==self::TYPE) {
            $id=wp_insert_post(['post_type'=>self::TYPE,'post_status'=>'publish','post_title'=>'Website-inhoud'],true);
            if (is_wp_error($id) || !$id) wp_die('Website-inhoud kon niet worden geopend.');
            update_option('blanco_content_id',$id,false);
        }
        return (int)$id;
    }

    /** Explicit content allowlist; disabled module values stay stored, but cannot be submitted. */
    public static function active_areas(): array {
        $areas=[];
        foreach (acf_get_fields('group_blanco_website') ?: [] as $field) {
            $meta=self::FIELDS[$field['name']] ?? null;
            if (!$meta || ($field['name']==='meldingen' && !Theme::config()['modules']['bars'])) continue;
            [$area,$group,$label,$help]=$meta;
            $field['_content_group']=$group;
            $field['label']=$label;
            $field['instructions']=$help;
            $areas[$area]['title']=self::AREAS[$area];
            $areas[$area]['fields'][$field['key']]=$field;
        }
        return array_replace(array_intersect_key(self::AREAS,$areas),$areas);
    }

    public static function explain(array $field): array {
        $field['wrapper']['width']=in_array($field['name'],['telefoon','email'],true)?'50':'100';
        if ($field['type']==='textarea') $field['rows']=4;
        if ($field['type']==='wysiwyg') {$field['toolbar']='basic'; $field['delay']=0;}
        if ($field['name']==='niet_gevonden_titel') $field['placeholder']=self::NOT_FOUND_TITLE;
        return $field;
    }

    public static function screen(): void {
        if (!current_user_can('edit_pages')) wp_die('Geen toegang.', '', ['response'=>403]);
        $id = self::ensure_id();
        if (!current_user_can('edit_post', $id)) wp_die('Geen toegang.', '', ['response'=>403]);
        $areas = self::active_areas();
        $requested = sanitize_key($_GET['tab'] ?? str_replace(self::SLUG . '-', '', sanitize_key($_GET['page'] ?? '')));
        $selected = isset($areas[$requested]) ? $requested : array_key_first($areas);
        echo '<div class="wrap swc"><header class="swc-heading"><div><span class="swc-eyebrow">JE WEBSITE BEHEREN</span><h1>Website-inhoud</h1><p>Werk je teksten, contactgegevens en afbeeldingen bij. Kies links een onderdeel om te beginnen.</p></div><a class="button swc-view" href="' . esc_url(home_url('/')) . '" target="_blank" rel="noopener">Bekijk website <span aria-hidden="true">↗</span></a></header>';
        if (isset($_GET['saved'])) echo '<div class="notice notice-success swc-saved"><p>Je wijzigingen zijn opgeslagen en staan op de website.</p></div>';
        if (!$areas) { echo '<div class="swc-empty">Er is momenteel geen algemene website-inhoud om aan te passen.</div></div>'; return; }
        echo '<form class="swc-form" method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        wp_nonce_field('blanco_content_all');
        echo '<input type="hidden" name="action" value="blanco_save_content"><input type="hidden" name="content_area" value="all"><input type="hidden" name="content_tab" value="' . esc_attr($selected) . '">';
        acf_form_data(['screen'=>'website-content','post_id'=>$id]);
        echo '<div class="swc-workspace"><nav class="swc-tabs" role="tablist" aria-label="Website-onderdelen" aria-orientation="vertical">';
        $icons = ['contact'=>'phone','header'=>'align-wide','cta'=>'megaphone','footer'=>'editor-insertmore','pages'=>'media-text','notfound'=>'warning'];
        foreach ($areas as $area=>$data) {
            echo '<button type="button" role="tab" id="swc-tab-' . esc_attr($area) . '" aria-controls="swc-panel-' . esc_attr($area) . '" aria-selected="' . ($area===$selected?'true':'false') . '" tabindex="' . ($area===$selected?'0':'-1') . '" data-area="' . esc_attr($area) . '"><span class="dashicons dashicons-' . esc_attr($icons[$area]) . '" aria-hidden="true"></span><span>' . esc_html($data['title']) . '</span></button>';
        }
        echo '<p class="swc-nav-note">Je kunt tussen onderdelen wisselen. Sla je wijzigingen op als je klaar bent.</p></nav><div class="swc-panels">';
        foreach ($areas as $area=>$data) {
            echo '<section class="swc-panel" id="swc-panel-' . esc_attr($area) . '" role="tabpanel" aria-labelledby="swc-tab-' . esc_attr($area) . '"' . ($area===$selected?'':' hidden') . '><div class="swc-panel-intro"><h2>' . esc_html($data['title']) . '</h2><p>' . esc_html(self::HELP[$area]) . '</p></div>';
            $groups=[];
            foreach($data['fields'] as $field) $groups[$field['_content_group']][]=$field;
            $accordion = count($groups) > 1;
            foreach ($groups as $title=>$fields) {
                echo $accordion
                    ? '<details class="swc-field-group"><summary>' . esc_html($title) . '<span class="swc-group-count">' . count($fields) . (count($fields) === 1 ? ' veld' : ' velden') . '</span></summary>'
                    : '<div class="swc-field-group">';
                echo '<div class="acf-fields -clear">';
                foreach ($fields as $field) acf_render_fields([self::explain($field)], $id);
                echo '</div>' . ($accordion ? '</details>' : '</div>');
            }
            echo '</section>';
        }
        echo '</div></div><footer class="swc-savebar"><p class="swc-status" role="status" aria-live="polite">Wijzigingen in alle onderdelen worden samen opgeslagen.</p><button type="submit" class="button button-primary button-large">Alles opslaan</button></footer></form></div>';
    }

    /** Reject unlisted keys inside repeaters too, before any partial write happens. */
    public static function valid_payload(array $values, array $fields): bool {
        foreach ($values as $key => $value) {
            if (!isset($fields[$key])) return false;
            $field = $fields[$key];
            if (in_array($field['type'], ['repeater','group'], true) && is_array($value)) {
                $children = array_column($field['sub_fields'] ?? [], null, 'key');
                $rows = $field['type'] === 'group' ? [$value] : $value;
                foreach ($rows as $index => $row) {
                    if ($index === 'acfcloneindex') continue;
                    if (!is_array($row) || !self::valid_payload($row, $children)) return false;
                }
            }
        }
        return true;
    }

    /** Validate the whole submission before writing any of its fields. */
    public static function store(array $values): void {
        $fields=[];
        foreach (self::active_areas() as $area) $fields += $area['fields'];
        if (!current_user_can('edit_pages') || !self::valid_payload($values,$fields)) throw new \RuntimeException('Niet-toegestane inhoudswijziging.');
        $id=self::ensure_id();
        if (!current_user_can('edit_post',$id)) throw new \RuntimeException('Geen toegang tot deze inhoud.');
        $before=ContentHistory::snapshot(array_keys($values),$id);
        acf_save_post($id,$values);
        ContentHistory::record($id,$before,ContentHistory::snapshot(array_keys($values),$id));
    }

    public function save(): void {
        if (!current_user_can('edit_pages')) wp_die('Geen toegang.','',['response'=>403]);
        check_admin_referer('blanco_content_all');
        $values=$_POST['acf'] ?? [];
        $fields=[];
        foreach (self::active_areas() as $area) $fields += $area['fields'];
        if (!is_array($values) || !self::valid_payload($values,$fields)) wp_die('De instellingen zijn gewijzigd of het formulier bevat niet-toegestane velden. Open het formulier opnieuw.','',['response'=>403]);
        acf_validate_save_post(true);
        self::store($values);
        wp_safe_redirect(admin_url('admin.php?page='.self::SLUG.'&tab='.sanitize_key($_POST['content_tab'] ?? '').'&saved=1'));
        exit;
    }

    /** Keep the existing link visible until an editor assigns the new menu. */
    public static function legacy_footer_links(): array {
        $id = self::id();
        if (get_post_type($id) !== self::TYPE || get_post_status($id) !== 'publish') return [];

        $link = get_post_meta($id, 'footer_link', true);
        return is_array($link) && !empty($link['url']) && esc_url_raw($link['url']) ? [$link] : [];
    }

    public static function data(): array {
        $id=self::id();if(!$id||get_post_type($id)!==self::TYPE||get_post_status($id)!=='publish')return [];
        $data=get_fields($id)?:[];
        $data['telefoon_uri']=preg_replace('/[^0-9+]/','',(string)($data['telefoon']??''));
        $data['email']=sanitize_email($data['email']??'');
        $data['socials']=array_values(array_filter((array)($data['socials']??[]),static fn($row)=>!empty($row['naam'])&&!empty($row['url'])&&esc_url_raw($row['url'])));
        return $data;
    }
}
