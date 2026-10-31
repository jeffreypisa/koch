# Functionele inventaris en hergebruik uit Skeletor

Geactualiseerd op 30 oktober 2026 naar aanleiding van Jeffrey’s correctie: een maatwerkstarter behoudt de bewezen functionaliteit, met haar kwaliteitscorrecties en tests. Alleen de algemene ontwerppanelen hoeven weg. De eerste Blanco-versie vereenvoudigde menu en filters te ver en is daarom uitgebreid in 1.1.0.

## Overgenomen in de basis

| Functie | Skeletor-bron | Blanco en aanpassing |
| --- | --- | --- |
| Megamenu, dropdown, takeover | header.js, header.twig en menu-partials | Dezelfde scripts, templates en bijbehorende header/dropdown/takeover-SCSS. Configuratie komt uit code. Hover/klik, paneelwisselen, toetsenbord, Escape, actieve links en takeover-focusbegrenzing behouden. |
| Scrollende header | header.js en _header.scss | static/fixed/reveal, echte hoogtemeting, zichtbare offset, topbar niet dubbel tellen, mobiele knop en sluiten bij schermwissel. Aanvullend direct initialiseren bij laden, zodat fixed meteen vast staat. |
| Mobiele panelen | mobileMenu.js en mobile-menu.twig | Dezelfde niveaus, terugknoppen, overgang en scrollblokkade. Aanvullend focus naar het actieve paneel, focusbegrenzing, inert achtergrond/inactieve panelen en focusherstel bij sluiten. |
| Menu-inhoud | ACF-menuveldgroep | Dropdownintro en CTA, plus link/actieknop-keuze blijven bij menu-items. Geen algemeen ontwerppaneel. |
| AJAX-filtering | filter.js en Components_Filter | Debounce, annuleren van oude aanvragen, nieuwste antwoord leidend, sorteren, actieve labels, wissen, hiërarchie, tellingen, selecties, ranges en datumvelden behouden. |
| Bijladen en paginering | Dezelfde filterclient | Knop, automatisch en pagina’s; geen dubbele aanvragen, niet overslaan na mislukte aanvraag, laatste pagina stopt. Query, batchgrootte en template staan serverzijdig vast. |
| Querybouw | Components_Filter::build_query_from_filters | Bestaande taxonomie-, relatie-, getal- en datumlogica. Site Factory-routing en optieafhankelijkheden verwijderd. De AJAX-adapter is opnieuw aangesloten en getest; de oude handler is niet blind gekopieerd. |
| Zoeken in ACF | ThemeSearch | Alleen schema-goedgekeurde tekst indexeren; titelprioriteit, openbare typen, privé-/wachtwoordbescherming en batchindex. Verwijzingen naar de niet meegenomen sjabloonmodule verwijderd. |
| Afbeeldingen en cropeditor | ThemeImageCrops en image-crops.js/CSS | Rechtecontrole, focus, zoom, versies bij opslaan, echte crop-pixels, gegenereerde srcsets, origineel behouden en niet opschalen. Verhoudingen staan in code. |
| Veilige SVG | ThemeSvgUploads | Sanitizer, verwijderen van scripts/externe verwijzingen, uploadrechten en bestandsinhoudcontrole behouden. Composer-afhankelijkheid teruggenomen. |
| Sliders | Swiper.php-adapter en swiperInit.js | Groepsnavigatie, dots, laatste groep, onafhankelijke instanties, lege bediening verbergen en responsive weergave. CSS vervangt gelijke-hoogtemetingen. Aanvullend veilig opnieuw initialiseren binnen bijgewerkte inhoud. |
| Galerij-lightbox | lightgalleryInit.js en _gallerij.scss | De bestaande markup is behouden; vanaf 1.8.0 gebruikt Blanco PhotoSwipe 5.4.4 (MIT) met openen/sluiten, zoom, toetsenbord, thumbnails en een laag boven header/beheerbalk. Asset wordt alleen waar nodig geladen. |
| Basiscomponenten | components/library | Tekst, kop, accordion en iconen hergebruikt. Kleine knop-/afbeeldingsadapters verbinden de componenten met vaste projectstijl, cropgegevens en veilige output. |
| Releasebeheer | theme-release.py en workflow | Eigen Blanco-versies, intacte geschiedenis en controle bij pushes/PR’s. |

## Belangrijke aansluitingen en correcties

- Standaard Bootstrap-dropdownopmaak uit de eerste Blanco-versie is vervangen door Skeletors bijbehorende navigatieopmaak.
- De server vertrouwt uitsluitend het ingestelde archief, openbare typen en inhoudsvelden. Een browseraanvraag mag geen andere template, berichttypen of onbeperkte batchgrootte afdwingen.
- Tellingen worden berekend voor het juiste berichttype en zonder het huidige filter vast te zetten. Privé- en wachtwoordinhoud telt niet mee.
- Meerdere checkboxwaarden behouden [] in deelbare URL’s. Zo gaat bij herladen geen selectie verloren.
- De URL van een berichtenoverzicht blijft ook met zoekterm hetzelfde overzicht, in plaats van ongemerkt een zoekopdracht over alle typen te worden.
- De bestaande lightbox-laagcorrectie hoort bij de galerij; alleen de JavaScript-initialisatie overnemen was onvoldoende.
- De oude wcag.js uit Skeletor verwijdert bij muisfocus actief focus van links en knoppen. Dit gedrag is bewust niet meegenomen: Blanco behoudt browserfocus, :focus-visible en expliciete focusbegrenzing in menu’s.

## Per project bewust kiezen

| Onderdeel | Keuze |
| --- | --- |
| Hero-varianten, uitgebreide tekstanimaties, decoratieve achtergronden | Ontwerpmodules, afhankelijk van Figma. Neem bij gebruik de bestaande techniek en haar tests gericht over; maak geen ontwerpinstellingenpaneel. |
| Gedeelde sjablonen en verwijder-/gebruiksbeveiliging | Vanaf 1.2.0 als optionele complete inhoudsmodule aanwezig; standaard uit. Zie MODULES.md. |
| In-page navigatie, breadcrumbs en gerelateerde inhoud | Vanaf 1.2.0 aanwezig: breadcrumbs/gerelateerd in de basis, inhoudsnavigatie optioneel. Koppel aan de daadwerkelijke Figma-opbouw en inhoudsroutes. |
| WooCommerce, agenda, meertaligheid, formulieren en Vimeo-integratie | Alleen activeren en integraal testen wanneer het project dit gebruikt. Een datumlabel is geen agendaimplementatie; externe plugins en formulieren hebben eigen integratiecontroles nodig. |
| Websitebeheer, handleidingen en bureau-branding | Blijven in de losse plugin. |
| Teasermaker, algemeen ontwerpsysteem, instellingenimport en Site Factory | Buiten de maatwerkstarter; het ontwerp staat in Twig/SCSS en de projectconfiguratie. |

## Wat toekomstige projecten nog controleren

De generieke techniek en regressies zijn de herbruikbare basis. Controleer bij een nieuw Figma-ontwerp opnieuw de gewijzigde markup, headerhoogtes, zichtbaarheid/contrast, echte menu-inhoud, gekozen filters, pluginintegraties en responsive compositie. Bestaande tests vervangen niet de controle van die projectaanpassingen. Zie QA.md en QA-RESULTATEN.md voor aantoonbaar uitgevoerde checks en grenzen.

## Bronmoment

Overgenomen uit Skeletor 2.9.17, Git-commit `2dbf22632f74f3842ffe61d38ccfeb1bbadceffc`. Blanco heeft eigen commits, tests en releasegeschiedenis; de bronreferentie is bedoeld voor toekomstige vergelijking, niet als automatische updatekoppeling.

## Tweede audit uitgevoerd in 1.2.0

De 43 PHP-modules, componenten, scripts, templates en relevante tests zijn nogmaals vergeleken. Overgenomen: ContentLayouts-collectiegedrag; Breadcrumbs-hiërarchie; actieve archiefmenu’s; SingleOptions-metadata; related-content-querypatroon; ACFScripts-editorhulp; WebsiteContent/Socials-inhoudspatroon; ThemeForms-presentatie; complete SectionLibrary met eigen adapters; InpageNav; video/referrerbeveiliging; scrollAnimations en tekst/beeld-CSS; bars.js; lokale-font-rendering; ProjectContent-JSON-scheiding; Includes-cachemaatregelen; achtergrondafhankelijke strookafstand. De concrete implementatie, bewuste grenzen en modulekeuzes staan in MODULES.md. Een bronverwijzing betekent niet dat het volledige gelijknamige ontwerppaneel is overgenomen.

## Opbouwronde 1.3.0

Skeletors section-uninterrupted-/effectieve-achtergrondregels, ThemeSections-gap/overervingspatronen, Teasers-surfacecorrectie, Swiper-controle-/mobileOnly-keten, editorial-contentmarges en rem/vw-typografieschaal zijn gericht vertaald naar Blanco. Geen Theme Options-ontwerpsysteem overgenomen. Slotstroken staan nu binnen main; lege stroken worden vóór de wrapper afgehandeld. De actuele bouwafspraken staan in OPBOUW.md, zodat een nieuw Codex-project deze principes expliciet meekrijgt.

## Afwerkingsronde 1.4.0

Opnieuw vergeleken: Swiper.php/Twig/_swiper.scss/swiperInit.js, footer.js/footeropbouw, image.php/Twig en cropverhoudingen, mobiele menu-/viewportregels, redactionele scrollvlakken en de bijbehorende documentatie/tests. De nuttige keten zit in kleine afwerkingen: randmasker met gecompenseerde schilderruimte, conditionele zijpijlen, focusruimte, responsive beeldgeometrie en een footer die korte inhoud opvangt.

De oorspronkelijke footer.js rekent windowhoogte minus footerhoogte uit. Blanco gebruikt voor hetzelfde doel CSS-flex en dynamische viewporthoogte, zodat geen tweede resizeberekening naast de header nodig is. De oorspronkelijke beeldcomponent bewaakt breedte/hoogte/object-fit; de Blanco-adapter verloor img-fluid bij kaartclasses. Dat is systematisch hersteld, inclusief ratio-reservering. De standaardkaart is 3:2; 3:4 is beschikbaar. Bestaande tests en nieuwe grensgevallen staan in QA-RESULTATEN.md.

Daarnaast: een tweepixeloverloop door brede verborgen megamenugutters bij 992px is begrensd op het paneel, zonder de inhoudskantlijn te verschuiven. Eigen megamenupanelen gebruiken dezelfde Sass-opmaak onder een aparte herkenning, zodat Bootstraps gedelegeerde toetsenbordhandler ze niet als gewone dropdown probeert te openen. Pijltjes en Escape behouden hun eigen focus-/sluitlogica. Tabellen/codeblokken houden horizontale scrollgebaren binnen hun eigen scrollvlak. Reeds aanwezige zaken zoals stabiele slidehoogtes, reduced motion, idempotente initialisatie, cropbehoud en mobiele menu-focus zijn behouden; dit zijn geen opnieuw toegevoegde modules.

## Website-inhoud 1.5.0

ThemeWebsiteContent en de bijbehorende gewone CSS-/JS-bronnen zijn aangepast naar Blanco’s bestaande CPT-opslag. Behouden: tabbladen, pictogrammen, uitleg, inklapbare groepen, vaste opslagbalk, toetsenbordnavigatie, foutveldonthulling en waarschuwing bij onopgeslagen wijzigingen. De veldallowlist en moduleafhankelijkheid blijven serverzijdig; geen Skeletor-optievelden of ontwerppaneel geïmporteerd. Zie WEBSITE-INHOUD.md voor de vaste aanpak voor nieuwe sites.

De oorspronkelijke blogdemo is vanaf 1.5.1 uitgezet op gebruikersverzoek. De bestaande collectie- en AJAX-techniek blijft beschikbaar voor site-eigen openbare berichttypen; post en reacties horen niet bij de nieuwe-sitebasis.

## Websitebeheer 1.6.0

De losse Emonks Dashboard-plugin is geïnstalleerd. ThemeWorkspaceIntegration en de klantgerichte uitleg zijn gericht vertaald naar Blanco’s inhoudsroute, rechten en actieve modules. Geen bureaugegevens, oude Thema-links of niet-beschikbare geschiedenisfunctie overgenomen. Zie WEBSITEBEHEER.md.

## Geschiedenis, cache en datumkolommen 1.7.0

ThemeHistory is vertaald naar Blanco’s private inhoudsdocument met veldscope, actor/diff, actuelewaardebewaking en schema-/rechtencontrole. Herstel wordt ook tegen actuele ACF-validatie gecontroleerd. De cachepatronen uit ACFScripts en ThemeWebsiteContent zijn gebundeld tot één gedeelde invalidatie na opslag. WPAdmin’s datumkolommen en SQL-sortering zijn overgenomen zonder vaste Agenda-veldnaam of type. Zie GESCHIEDENIS-CACHE-DATUMS.md.
