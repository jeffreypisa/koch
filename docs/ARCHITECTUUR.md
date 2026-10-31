# Architectuur

Blanco is een zelfstandig maatwerkstarterthema. Het behoudt de bestaande functionaliteit en bijbehorende kwaliteitscorrecties uit Skeletor; alleen het instelbare ontwerpsysteem is verwijderd. Ontwerp en technische keuzes staan in code. Bewerkbare inhoud blijft in WordPress/ACF.

## Onderdelen

- src/Theme.php: WordPress-setup, context en gericht laden van assets.
- src/Navigation.php: configuratie naar dezelfde header-/menutemplates vertalen. Geen Thema-opties.
- assets/js/scripts/header.js en mobileMenu.js: Skeletors header-, mega-, dropdown-, takeover- en mobiele panelen. Bijbehorende SCSS staat in assets/scss/layout/.
- src/Archive.php: vertrouwde configuratie uit config/theme.php koppelen aan de bestaande Components_Filter-querybouwer, presentatietemplates en AJAX-client. Aanvragen mogen geen berichttype, templates of limieten kiezen buiten de configuratie.
- components/library/filter/: overgenomen filtertypen, tellingen, hiërarchie en actieve labels. Alleen de optiebepaalde Site Factory-herschrijfregels zijn verwijderd. URL-synchronisatie gebruikt queryparameters.
- src/Search.php: zoeken in titel, inhoud en goedgekeurde ACF-tekstvelden; privé- en wachtwoordinhoud uitgesloten. De afgeleide index wordt bij opslaan en in batches bijgewerkt.
- src/ImageCrops.php en assets/js/admin/image-crops.js: niet-destructieve focuspunten, uitsnedes, responsive afgeleiden, rechtencontrole en bescherming tegen gelijktijdig overschrijven. Verhoudingen komen uit config/theme.php, niet uit een optiespagina.
- src/SvgUploads.php: bestaande SVG-sanitizer en uploadrechten.
- components/library/: kop, tekst, knopadapter, iconen, afbeelding, accordion en slider. Afbeeldingen gebruiken de gedeelde cropgegevens en behouden alt/srcset/afmetingen.
- assets/js/plugins/galleryInit.js: bestaande lightbox met de bijbehorende laagcorrectie boven headers.

## Configureren

config/theme.php bepaalt menulocaties, headerkeuze, headergedrag, actieve modules, afbeeldingsverhoudingen en archieven. Kleuren, typografie, afrondingen en maatwerkstijl blijven in assets/scss/.

De standaard is mega_dropdown met hover en reveal. normal is de gewone dropdownvariant; takeover gebruikt de eigen menu-locaties. scroll kent static, fixed en reveal. Het geteste omslagpunt is Bootstrap lg; verander bij een ander omslagpunt ook de SCSS-menu_breakpoint, zodat gedrag en styling blijven overeenkomen.

Archieven worden per werkelijk geregistreerd openbaar berichttype gedefinieerd. De basis registreert zelf geen openbaar inhoudstype; configureer uitsluitend de typen van de nieuwe site. Hergebruik de filterdefinities voor taxonomieën, selecties, checkboxen, knoppen, getal- en datumranges. De starter heeft geen standaardblog; kies filters bij de site-eigen berichttypen. Berichttypen en taxonomieën blijven in een siteplugin of site-eigen ACF-modellen.

Laadmodi: more (knop), auto (observer) en pages (paginanavigatie). Dezelfde serverquery rendert de eerste pagina en de AJAX-resultaten. Gelijke datums krijgen een vaste ID-sortering. Zoekterm, filters en sortering blijven in een deelbare URL staan; meerdere waarden blijven arrays. Een zoekterm op een berichtenoverzicht verandert bij herladen de berichttypescope niet.

## Samenwerking en grenzen

De bronherkomst, bewuste adapters en onderdelen buiten de basis staan in SKELETOR-HERGEBRUIK.md. Die inventaris is leidend voor verdere overnames.

Na AJAX wordt blanco:results-updated uitgezonden met detail.root. Sliders en galerijen kunnen nieuwe inhoud daarbinnen initialiseren, zonder bestaande sliders opnieuw te starten. Maatwerktemplates kunnen hun benodigde assets vooraf aanmelden via blanco_needs_slider en blanco_needs_gallery.

Een nieuw project krijgt een eigen kopie en Git-geschiedenis. Er is geen runtimekoppeling of automatische update vanuit Skeletor. De basis bevat geen site-eigen inhoudstypen en geen optiesimport, Teasermaker of Site Factory-beheer.

## Figma

Er is nog geen Figma-ontwerp aangeleverd. De huidige compositie is een functionele demonstratie. Het ontwerp wordt per project aangepast; het bewezen gedrag en de regressiecontroles blijven behouden.

## Uitbreiding 1.2.0

src/Content.php beheert openbare collectiequeries, breadcrumbs, artikelgegevens, gerelateerde inhoud en deel-URL’s. src/WebsiteContent.php bevat uitsluitend centrale bewerkbare inhoud. src/SectionLibrary.php behoudt de oorspronkelijke complete sjabloonlogica met Blanco-schema en -rechten. src/Modules.php en Integrations.php sluiten optionele onderdelen en technische kwaliteitsregels aan. Zie MODULES.md voor configuratie en grenzen. Zonder moduleactivering blijven extra features uit; hun schema blijft beschikbaar voor opgeslagen inhoud.

## Presentatieketen 1.3.0

src/Sections.php bepaalt codekeuzes, zichtbare inhoud en effectief vlak vóór rendering. Section_rows compileert inhoud één keer per weergave; assetdetectie inspecteert dezelfde voorbereidingsregels. presentation in config/theme.php bevat uitsluitend codekeuzes. _presentation.scss gebruikt de bestaande Sass-kleuren voor vlakvergelijking en kaart-/linkcontrast. _editorial.scss en settings/_type.scss leveren gedeelde tekst- en marginlogica. Zie OPBOUW.md.

## Website-inhoud 1.5.0

WebsiteContent behoudt de Skeletor-beheerpagina en adminassets, met Blanco’s bestaande private inhoudsdocument als opslag. Geen tussenpagina of algemene berichteditor. Inhoud wordt expliciet per tabblad en groep toegelaten en vóór opslag volledig gevalideerd. Zie WEBSITE-INHOUD.md voor de verplichte inrichting van nieuwe sites.

## Standaardblog en reacties

WordPressDefaults schakelt het ingebouwde post-type uit voor beheer, REST, navigatie en openbare selecties. Reacties en pingbacks zijn gesloten, ook via inzendroutes. Het type blijft intern geregistreerd vanwege WordPress-core. Nieuwe sites krijgen standaard lege archives/single-configuraties; gebruik site-eigen inhoudstypen met de bestaande collectie-/AJAX-componenten. Er wordt nooit inhoud gewist bij activatie.

WordPressDefaults schakelt vanaf 1.5.2 ook Gutenberg uit voor alle pagina’s en eigen inhoudstypen, plus de blok-widgeteditor. De ingang naar de blok-site-editor is verborgen en de directe beheerroute is gesloten. ACF gebruikt de klassieke bewerkpagina. De gewone editorondersteuning en opgeslagen inhoud blijven behouden; er worden geen blokinhoud of frontendassets verwijderd.

De klassieke editor gebruikt vanaf 1.5.3 de normale WordPress/TinyMCE-opmaak. De globale frontend-editorstylesheet wordt niet geladen: Bootstrap Reboot verwijderde de gebruikelijke editorafstand en gebruikte daar niet beschikbare CSS-variabelen. Eventuele toekomstige Figma-editorstijlen moeten bewust worden aangesloten en op de editor worden afgestemd.

WorkspaceIntegration sluit de zelfstandige Emonks Dashboard-plugin aan. De plugin levert dashboard, algemene hulp en bureauprofiel; Blanco levert componentgerichte handleidingen en correcte inhoudslinks. Zie WEBSITEBEHEER.md.

ContentHistory registreert wijzigingen via WebsiteContent::store op het private inhoudsdocument; herstel gebruikt dezelfde opslagroute. Cache bundelt gedeelde invalidatie op shutdown. DateColumns neemt de bestaande Skeletor-kolom-/sorteerlogica over voor werkelijke ACF-datumvelden. Zie GESCHIEDENIS-CACHE-DATUMS.md voor scope en tests.
