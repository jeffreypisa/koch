<?php
/** Technical and design choices in code; editors manage only content. */
return [
    'menus' => ['primary'=>'Hoofdnavigatie', 'footer'=>'Footernavigatie', 'subfooter'=>'Subfooter', 'mobile'=>'Mobiele navigatie (optioneel)', 'takeover_primary'=>'Takeover hoofdmenu', 'takeover_secondary_1'=>'Takeover kolom 1', 'takeover_secondary_2'=>'Takeover kolom 2', 'takeover_secondary_3'=>'Takeover kolom 3'],
    'header' => [
        'mode'=>'takeover', // mega_dropdown | normal (dropdown) | takeover
        'interaction'=>'hover', // hover | click; keyboard and touch are preserved
        'scroll'=>'reveal', // static | fixed | reveal
        'breakpoint'=>'lg',
        'transparent'=>false,
        'contrast'=>'dark', // text tone when a transparent header is enabled
        'topbar'=>'', // optional content, no empty bar
        'dossier_url'=>'https://branding.nl/', // Temporary external portal URL.
    ],
    'icons' => ['regular','light','solid','brands'],
    'images' => ['koch-history'=>[1074,903,true],'koch-text-photo'=>[1464,1150,true],'koch-hero-mobile'=>[1125,636,true],'koch-specialist'=>[1178,1008,true],'koch-page-banner'=>[2000,514,true],'koch-cta'=>[1464,458,true],'koch-map'=>[1200,1164,true], 'koch-area-feature'=>[2000,962,true], 'blanco-card'=>[900,600,true], 'blanco-wide'=>[1600,900,true], 'koch-hero'=>[1400,1068,true], 'koch-banner'=>[1800,900,true], 'koch-portret'=>[900,1200,true], 'koch-menu-preview'=>[764,922,true]],
    'image_ratios' => [
        'koch-history'=>['w'=>358,'h'=>301,'label'=>'Koch geschiedenis'],
        'koch-text-photo'=>['w'=>732,'h'=>575,'label'=>'Koch grote foto naast tekst'],
        'koch-hero-mobile'=>['w'=>375,'h'=>212,'label'=>'Koch mobiele hero'],
        'koch-specialist'=>['w'=>589,'h'=>504,'label'=>'Koch specialist in strook'],
        'koch-page-banner'=>['w'=>1450,'h'=>373,'label'=>'Koch pagina-introductie'],
        'koch-cta'=>['w'=>732,'h'=>229,'label'=>'Koch actiestrook'],
        'koch-map'=>['w'=>367,'h'=>356,'label'=>'Koch kaartachtergrond'],
        'koch-area-feature'=>['w'=>722,'h'=>347,'label'=>'Rechtsgebied tabfoto'],
        'koch-menu-preview'=>['w'=>382,'h'=>461,'label'=>'Koch menufoto'],
        '2x1'=>['w'=>2,'h'=>1,'label'=>'Panorama 2:1'],
        'koch-hero'=>['w'=>709,'h'=>541,'label'=>'Koch hoofdbeeld'],
        '1x1'=>['w'=>1,'h'=>1,'label'=>'Vierkant'],
        '4x3'=>['w'=>4,'h'=>3,'label'=>'Liggend 4:3'],
        '3x2'=>['w'=>3,'h'=>2,'label'=>'Liggend 3:2'],
        '3x4'=>['w'=>3,'h'=>4,'label'=>'Portret 3:4'],
        '16x9'=>['w'=>16,'h'=>9,'label'=>'Breed'],
    ],
    'image_size_ratios' => ['koch-history'=>'koch-history','koch-text-photo'=>'koch-text-photo','koch-hero-mobile'=>'koch-hero-mobile','koch-specialist'=>'koch-specialist','koch-page-banner'=>'koch-page-banner','koch-cta'=>'koch-cta','koch-map'=>'koch-map', 'koch-area-feature'=>'koch-area-feature', 'blanco-card'=>'3x2', 'blanco-wide'=>'16x9','koch-hero'=>'koch-hero','koch-banner'=>'2x1','koch-portret'=>'3x4','koch-menu-preview'=>'koch-menu-preview'],
    'modules' => ['archive_filters'=>true,'search'=>true,'image_crops'=>true,'svg_uploads'=>true,'gallery'=>true,'templates'=>false,'inpage_nav'=>false,'video'=>false,'motion'=>false,'bars'=>false,'forms'=>true],
    'archives' => [
        'koch_kennis'=>['post_type'=>'koch_kennis','title'=>'Kennisoverzicht','per_page'=>12,'load'=>'more','search'=>false,'sort'=>false,'filters'=>['rechtsgebied'=>['name'=>'rechtsgebied','label'=>'Rechtsgebied','type'=>'select','source'=>'taxonomy']]],
        'koch_team'=>['post_type'=>'koch_team','page_path'=>'ons-team','title'=>'Ons team','per_page'=>18,'load'=>'more','search'=>false,'sort'=>false,'filters'=>['functie'=>['name'=>'functie','label'=>'Functie','type'=>'select','options'=>['Notaris'=>'notaris','Kandidaat-notaris'=>'kandidaat-notaris','Medewerker'=>'medewerker']],'rechtsgebied'=>['name'=>'rechtsgebied','label'=>'Rechtsgebied','type'=>'select','source'=>'taxonomy']]],
    ],
    'single' => ['koch_kennis'=>['related'=>3]],
    'breadcrumbs' => true,
    'bottom_templates' => ['single'=>[], 'archive'=>[]],
    'inpage_nav' => ['title'=>'Inhoud','headings'=>'h2h3'],
    'fonts' => [['family'=>'Scope One','file'=>'fonts/scope-one-400.woff2','weight'=>'400','style'=>'normal'],['family'=>'Source Sans Pro','file'=>'fonts/source-sans-pro-300.woff2','weight'=>'300','style'=>'normal'],['family'=>'Source Sans Pro','file'=>'fonts/source-sans-pro-400.woff2','weight'=>'400','style'=>'normal'],['family'=>'Source Sans Pro','file'=>'fonts/source-sans-pro-600.woff2','weight'=>'600','style'=>'normal'],['family'=>'Source Sans Pro','file'=>'fonts/source-sans-pro-700.woff2','weight'=>'700','style'=>'normal']], // ['family'=>'Projectfont','file'=>'fonts/project.woff2','weight'=>'100 900','style'=>'normal']
    'video' => ['display'=>'popup'], // Opt-in video module: popup or inline. Popup also requires gallery.
    'bars' => ['autoplay'=>false,'interval'=>5000],
    'presentation' => [
        'page_surface'=>'body',
        'defaults'=>['background'=>'transparent','gap'=>'standard','columns'=>3,'card_surface'=>'auto','background_media'=>false,'overlay'=>false,'spacing'=>true,'slider'=>['arrows'=>'desktop','dots'=>'mobile','mobileOnly'=>false]],
        'types'=>['koch_tekst_foto'=>['background_media'=>true,'spacing'=>false],'koch_geschiedenis'=>['background'=>'tertiary'],'koch_cta'=>['background_media'=>true,'spacing'=>false],'cta'=>['background'=>'primary','spacing'=>false],'koch_banner'=>['background_media'=>true,'spacing'=>false],'koch_uitgelicht'=>['background_media'=>true,'spacing'=>false],'koch_formulier'=>['background_media'=>true,'spacing'=>false],'koch_locaties'=>['background'=>'tertiary']],
        'hero'=>['background'=>'transparent','hidden'=>false],
    ],
    'sections' => ['tekst','tekst_beeld','kaarten','collectie','accordion','galerij','cta','contact','koch_rechtsgebieden','koch_quote','koch_banner','koch_locaties','koch_formulier','koch_portret','koch_uitgelicht','koch_tekst_foto','koch_cijfers','koch_grafiek_staaf','koch_grafiek_ring','koch_geschiedenis','koch_cta','koch_review'],
];
