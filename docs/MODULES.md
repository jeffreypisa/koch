# Herbruikbare onderdelen en modules

Actuele basis: Blanco 1.13.0, 31 oktober 2026. De oorspronkelijke module-audit is uitgewerkt vanuit Skeletor 2.9.17, broncommit 2dbf22632f74f3842ffe61d38ccfeb1bbadceffc. Geen runtime-afhankelijkheid van Skeletor.

## Vaste basis

- `Content::collection()` gebruikt geregistreerde openbare typen. Automatisch: begrensd aantal, vaste sorteervolgorde, optionele openbare taxonomie/onderwerpen. Handmatig: volledige selectie in gekozen volgorde. Alleen gepubliceerde inhoud zonder wachtwoord. Dezelfde kaarten en Swiper als de overige stroken; grid, lijst en slider. Lege strook verbergen of melding tonen. Taxonomie moet daadwerkelijk bij het gekozen type horen; ongeldige combinaties geven niets terug. De onderwerpenkeuze biedt maximaal 500 termen per openbare taxonomie; bij grotere modellen is een gerichte AJAX-keuze nodig.
- Broodkruimels volgen paginaouders, berichtarchief, zoekroute en 404. Geen privé-oudertitels. Archiefmenu’s krijgen op detailroutes een actieve voorouderstatus, zonder onterecht `aria-current="page"`.
- Artikelgegevens staan per type onder `single` in config/theme.php. Auteur alleen met bestaande naam, afzonderlijke publicatie-/wijzigingsdatum, leestijd uit gewone en schema-goedgekeurde ACF-tekst, openbare taxonomieën. Filterbare taxonomieën verwijzen naar het geconfigureerde archief. Gerelateerd: dezelfde taxonomie eerst, daarna recent; geen huidige, dubbele, privé- of wachtwoordberichten.
- Afbeeldingen behouden de cropeditor en responsive attributen. Aanvullende codeopties: `object_fit:contain`, `show_caption:true`, `caption_position:below-left|below-right`, `popup:true`. Bij contain wordt het oorspronkelijke beeld behouden. Meld een maatwerk-popup vooraf aan via `blanco_needs_gallery`; zo blijft de galerijbundel gericht geladen. Zijwaartse en over het beeld geplaatste bijschriften zijn geen standaardvariant.
- `share_links(post.id, ['linkedin','whatsapp','email'])` levert veilig gecodeerde deel-URL’s; de template kiest plaatsing. Zie partials/share-links.twig. Geen trackingwidgets of externe SDK nodig.
- Website-inhoud is één niet-openbaar inhoudsdocument met eigen bewerklink en gewone paginarechten. Contactgegevens, sociale profielen en meldingen zijn inhoud; geen Thema-tabblad. De Contact-strook gebruikt dezelfde gegevens. Lege gegevens leveren geen verzonnen bedrijfsinhoud op.
- Editor: alfabetische stroken, herkenbare titels, verticale tabs, H2–H6 in TinyMCE en normale WordPress/TinyMCE-tekstweergave. Een uitgeschakeld strooktype verdwijnt uit toevoegen/dupliceren, maar opgeslagen inhoud en schema blijven behouden.

## Technische afwerking

Assets krijgen een versie plus bestandswijzigingstijd; de reeds gebundelde scripts zijn uitgesloten van SiteGrounds tweede minify/combine-pass. De werkelijke combinatie met SiteGround is nog niet op een server getest.

ACF-berichttypen en taxonomieën worden niet naar deze herbruikbare themamap geëxporteerd. Houd site-eigen modellen in de database/siteplugin. De themamap bevat alleen zijn herbruikbare veldgroepen. Er worden geen inhoudstypen zoals Nieuws of Agenda geregistreerd.

Vanaf 1.3.0 staat de volledige opbouwafspraak in OPBOUW.md: effectieve achtergrond, transparante vlakken, onderbroken achtergronden, hero/slotstroken, lege inhoud, collectieafstanden, kaartcontrast, sliderpresentatie en teksthiërarchie. Die afspraken zijn de bron voor nieuwe Figma-templates.

## Optionele modules

Zet de gewenste sleutel onder `modules` in config/theme.php aan. Voor gecontroleerde projectuitbreidingen bestaat het filter `blanco_config`. Een module activeren maakt het ontwerp niet automatisch passend bij Figma.

| Sleutel | Aanwezig gedrag en aansluiting |
| --- | --- |
| templates | Sjablonenmenu, gekoppeld of zelfstandige kopie, selectiepopup, opslaan van strook/opbouw, gebruiksoverzicht, verwijderen blokkeren zolang gekoppeld, toegang via edit_pages zonder persistente rolwijzigingen. Bron-Skeletor-module met eigen Blanco-type, veldschema en statische configuratie. Publicatie/wachtwoordcontrole, cyclische referenties en dieptelimiet blijven behouden. Gekoppelde wijzigingen verversen de zoekindex en ACF-cache van afnemers. Geen nieuwe geneste sjablonen in de editor. |
| inpage_nav | Oorspronkelijke desktoplijst en mobiele select, H2 of H2/H3, actieve kop, headeroffset, optionele sibling-/taxonomielinks via componentargumenten. Unieke gegenereerde IDs over het document, URL-hash en focus naar doelkop; reduced motion gebruikt direct scrollen. Kaarten/accordions uitgesloten als navigatiekop. Sibling-/taxonomiequeries maximaal 100 openbare items zonder wachtwoord. Zonder JS blijft de artikelinhoud leesbaar en verdwijnt de lege navigatie. |
| video | Gevalideerde YouTube-/Vimeo-URL met optionele eigen voorvertoning. Standaard popup via de galerijmodule; video.display=inline behoudt native responsive iframe. Popup laadt de actieve player pas bij openen en stopt bij sluiten/wisselen. YouTube gebruikt youtube-nocookie.com, Vimeo behoudt niet-openbare hashes. Referrer policy en directe link blijven behouden. Geen toestemmingsmanager of videohero-SDK. Zie VIDEO-POPUP.md. |
| motion | Oorspronkelijke scroll-/tekst-/beeldanimaties en bijbehorende CSS. Geen animatie standaard op inhoud gezet. Figma-templates gebruiken bestaande animate-/data-hero-motion-attributen; hero-reveal vóór initialisatie heeft een fail-open tijdslimiet. Focus en reduced motion behouden leesbaarheid. Nieuwe AJAX-inhoud wordt gericht geïnitialiseerd. |
| bars | Centrale meldingen als oorspronkelijke Bootstrap-carousel binnen de header, met handmatige vorige/volgende, optionele autoplay, pauze bij focus/hover/verborgen venster/reduced motion. Standaard autoplay uit. Zonder JS zijn alle meldingen leesbaar. De header meet de werkelijke balkhoogte. Geen algemene balkontwerpbouwer. |
| forms | Overgenomen Fluent Forms-presentatie en submitknopadapter op Bootstrap-variabelen. Plugin apart installeren; verzending, validatie, spam en toestemming zijn plugin-/projecttests. Het startscript mag met --forms Fluent Forms installeren en deze module aanzetten; het importeert geen projectformulier; controleer eventuele door de plugin aangemaakte voorbeeldformulieren. |

Voor gekoppelde slotstroken vul je `bottom_templates['single'|'archive'][berichttype]` met het ID van een gepubliceerd sjabloon. Dit zijn inhoudsverwijzingen per site en moeten bij een nieuwe klant opnieuw gekozen worden; kopieer geen demo-IDs. Deze koppelingen tellen mee in verwijderbeveiliging en laden slider-/galerijassets waar nodig.

Lokale fonts staan onder `fonts`: een lijst met family, file (alleen fonts/*.woff2), weight en style. Blanco genereert @font-face met font-display:swap. Kies de fontfamilie ook in SCSS en bouw opnieuw. Geen catalogus, downloader of externe Google Fonts-aanvraag; geen fonts uit een ander klantproject meeleveren.

## Bewust buiten de starter

De audit is geen opdracht om alle Skeletor-code ongefilterd te kopiëren. Geen brede redacteurrol met edit_theme_options, globale blokkade van gebruikersroutes, aanvullende WordPress-uitschakelingen buiten de gedocumenteerde WordPressDefaults, JavaScript dat focus verwijdert, algemene optiesoverdracht, Teasermaker of Site Factory. WooCommerce, agenda, meertaligheid en Websitebeheer blijven project-/pluginintegraties. Datumkolommen krijgen pas betekenis bij een werkelijk geregistreerd datumveld. Nieuwe Figma-hero’s, overlay-bijschriften, pluginkoppelingen en animatiecomposities blijven gericht ontwerpwerk.


Bij nieuwe meertalige sites mag het startscript met `--multilingual` Polylang installeren. Meertaligheid blijft een projectintegratie: talen, routes, menu’s, centrale inhoud en formulieren worden niet automatisch vertaald of ingericht. Zie STARTSCRIPT.md.
