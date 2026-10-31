# Overdracht — Blanco

Aangemaakt op 30 oktober 2026 op verzoek van Jeffrey. Blanco is de naam voor het maatwerkstarterthema naast Skeletor. Doel: Figma ontwerpen uitwerken met hergebruik van bewezen gedrag, zonder Thema-tabblad.

## Project openen

Open in Codex de map `/Users/jeffreypisa/Sites/blanco/wp-content/themes/blanco` als zelfstandig project. Lees eerst AGENTS.md. WordPress staat één installatie hoger: `/Users/jeffreypisa/Sites/blanco`; site-URL https://blanco.tst:8890.

## Volgende werkzaamheden

1. Eerste echte Figma-pagina aanleveren en uitwerken.
2. De inhoudsvelden aanpassen aan dat ontwerp; onnodige stroken uitschakelen via config/theme.php.
3. Gebruik docs/SKELETOR-HERGEBRUIK.md bij verdere uitbreidingen. Crops en AJAX zijn inmiddels onderdeel van de basis; grotere aanvullende inhoudsmodules blijven bewuste keuzes.

## Niet verwarren

De PHP-klasse StarterSite in Skeletor en het oude PLAN-starterthema.md horen bij Skeletor. Deze Blanco-map heeft eigen code en regels. Er is geen runtimekoppeling met Skeletor.

Er zijn geen accountwachtwoorden, ACF-licentiesleutels of databasegegevens in dit thema opgeslagen. ACF Pro is lokaal overgenomen als plugin; controleer een eigen licentie bij gebruik op een nieuwe productie-installatie.

## Codex-project

Deze map is voorbereid als zelfstandig lokaal Git-project. Toevoegen aan de Codex-zijbalk moet de gebruiker zelf doen: er is geen tool om een project aan te maken en de appbediening voor Codex is geblokkeerd. Kies deze themamap als projectmap.

## Lokale inrichting

De demonstratie gebruikt noindex. Uitgaande wp_mail wordt uitsluitend voor blanco.tst geblokkeerd door wp-content/mu-plugins/blanco-local-demo.php, buiten het distribueerbare thema. De bestaande standaard WordPress-inhoud is behouden. Tijdelijke inhoudstests zijn naar de prullenbak verplaatst.

## Aanscherping 1.1.0

De gebruiker wil de bewezen functionaliteit uit Skeletor behouden om herhaald testwerk te beperken. Menu’s en filtering zijn daarom teruggebracht naar de bestaande scripts/componenten en bijbehorende styling. De standaard is mega-dropdown met hover en reveal-header. normal (dropdown), takeover, click, static en fixed zijn als codekeuzes aanwezig. Zie de inventaris voor grenzen en testdekking.

## Aanscherping 1.2.0

De tweede audit is uitgewerkt. Vaste inhoudsbasis en standaard uitgeschakelde modules staan beschreven in MODULES.md. De demonstratie Componenten heeft een echte collectie van berichten; overige bestaande demo-inhoud behouden. Nieuwe klantprojecten activeren uitsluitend wat hun ontwerp gebruikt. Verdere projecten hoeven geen minimaal menu/filter opnieuw te bouwen; behoud het gedrag en de regressies.

## Aanscherping 1.3.0

Lees OPBOUW.md vóór nieuwe Figma-templates. De compositie blijft ontwerpwerk; de basis regelt effectieve strookvlakken, lege inhoud, binnen-/tussenruimte, kaartcontrast, typografie en volledige responsive sliderpresentatie. Website-inhoud bevat ook algemene klantteksten. De componentenpagina bevat een mobiel-slider-/desktoprastervoorbeeld.

## Aanscherping 1.4.0

Footer bereikt de schermonderkant bij korte pagina’s. Sliders hebben de oorspronkelijke zachte desktopranden en automatische zijpijlen, met focus-/rasteruitzonderingen. De oorzaak van te hoge kaartbeelden is hersteld: img-fluid bleef niet behouden bij een eigen class. Standaard nu 3:2, 3:4 beschikbaar. Lees de actuele afspraken in OPBOUW.md.

## Aanscherping 1.5.0

Website-inhoud moet even prettig blijven als in Skeletor. De tussenpagina en generieke editor zijn vervangen door de oorspronkelijke verzorgde beheerervaring. Blanco behoudt zijn eigen inhoudsopslag en veldkeys. Nieuwe sites volgen docs/WEBSITE-INHOUD.md; geen minimale beheerpagina terugbrengen.

## Standaardberichten en reacties — 1.5.1

Op expliciet verzoek zijn de 15 bestaande standaardberichten en de ene reactie op blanco.tst naar de prullenbak verplaatst. Berichten, reacties en discussie-instellingen zijn verborgen/uitgeschakeld. De oude berichtenpagina is losgekoppeld als blogoverzicht; gewone pagina’s en media blijven behouden. De drie menulinks naar het oude blogoverzicht zijn eveneens naar de prullenbak verplaatst. Nieuwe sites starten zonder blog of reacties en registreren zo nodig eigen inhoudstypen.

## Geen Gutenberg — 1.5.2

Gebruikersfeedback 30 oktober 2026: standaard geen Gutenberg in Blanco en nieuwe sites. Pagina’s en eigen inhoudstypen openen de klassieke bewerkpagina met ACF-stroken; ook widgets gebruiken de klassieke editor. Hiervoor is geen aparte Classic Editor-plugin nodig.

## Normale tekstweergave — 1.5.3

De gebruiker bedoelde met de vreemde tekst de opmaak in het tekstvak, niet dat het vak weg moest. De normale klassieke WordPress/TinyMCE-stijl is hersteld door de frontend-editorstylesheet niet meer te laden. Gewone tekstvelden en ACF-stroken blijven aanwezig; Gutenberg blijft uit.

## Websitebeheer — 1.6.0

Emonks Dashboard 1.1.2 is geïnstalleerd en actief in wp-content/plugins/websitebeheer. Het dashboard heeft een link naar Website-inhoud; de handleidingen zijn op Blanco afgestemd. Pluginbron, bureauprofiel en updates blijven zelfstandig. Nieuwe sites volgen docs/WEBSITEBEHEER.md.

## Overige auditpunten — 1.7.0

Geschiedenis en veilig herstel voor Website-inhoud, gebundelde cacheverversing en echte ACF-datumkolommen zijn toegevoegd. Websitebeheer verwijst nu ook naar Geschiedenis bij de herstelhandleiding. Geen nieuwe inhoudstypen voor nieuws/evenementen aangemaakt. Lees docs/GESCHIEDENIS-CACHE-DATUMS.md bij nieuwe sites.

## Cropuitleg — 1.7.1

De bestaande klantinstructie is verduidelijkt: minimale zoom, eigen crop boven focuspunt, gedeeld gebruik en het verschil tussen een crop bewerken en een paginaverhouding kiezen. Nieuwe sites volgen docs/AFBEELDINGEN-EN-CROPS.md voor de bewuste rol-/maat-/templatekoppeling vanuit Figma.

## Basiscontrole — 1.8.0, 31 oktober 2026

De volledige audit en grenzen staan in docs/AUDIT-2026-10-31.md. Gebruik docs/START-NIEUWE-SITE.md en scripts/verify-starter.py voor de volgende installatie. Drie gevonden punten zijn hersteld: beheerbalk-overlap van de mobiele menuknop/vaste header, serverfout bij een eigen archief zonder configuratie, en de resterende standaardblogfeed. Op gebruikersverzoek is LightGallery vervangen door PhotoSwipe (MIT), zonder betaalde sleutel. Bestaande galleryhooks en normale afbeeldingslinks blijven werken. De lokale tijdelijke audittype-/menu-/filterplugin, acht testitems en twee termen zijn opgeruimd.


## Browserregressies 1.9.0 — 31 oktober 2026

Automatische Playwright-controles toegevoegd voor 1440 × 1000 en 390 × 844 met touch-emulatie. De menuvarianten worden via dezelfde codeconfiguratie/Twig-rendering getest, met klikken, hover, toetsenbord en focus. De suite controleert ook static/fixed/reveal, de footer op een lege pagina, de mobiele ingelogde menuknop, slidergrenzen, PhotoSwipe en echte AJAX-filtering/URL-herstel/privacyscope.

Resultaat: 19 browsercontroles geslaagd, één bewust overgeslagen desktop-exemplaar van de specifiek mobiele beheersbalktest. De takeover-focuscontrole is aanvullend driemaal per viewport herhaald: zes geslaagd. De bestaande controleopdracht slaagt met 69 syntax-/suite-/releasechecks. Een verkeerde BLANCO_TEST_URL is vóór fixturecreatie geweigerd. De browserreeks is vervolgens zelfstandig na de PHP-controles uitgevoerd.

De suite maakt eigen tijdelijke pagina’s, menu, media, inhoudstypen/termen en een abonnee. De mu-plugin, objecten en afgeschermde systeemstatus worden bij normale beëindiging en testfalen opgeruimd; bij een harde onderbreking bestaat een aparte cleanup-opdracht. Er zijn geen gewone menutoewijzingen, homepage-instellingen, gebruikers of klantinhoud overschreven. CodeKit-assets zijn niet gewijzigd: deze release test de bestaande gebouwde interface. Lees BROWSERTESTS.md voor de opdrachten, systeemvereisten, rapporten en grenzen. De bestaande GitHub-workflow is geen browserrun tegen WordPress.


## Nieuwe websites starten — 1.10.0

scripts/start-site.py bereidt een zelfstandige kopie voor in een bestaande nieuwe lokale WordPress-installatie. Slug/naam, dependency-installatie, nieuwe CodeKit-URL en twaalf entrypoints zijn geautomatiseerd. --forms mag Fluent Forms installeren en de bestaande forms-module aanzetten; --multilingual mag Polylang installeren. --activate gebruikt eigen ACF Pro-/Websitebeheer-pakketten of bestaande doelplugins en richt waar nodig lege Home/primair menu in. Geen licentiegegevens, klantinhoud, database, uploads, mu-plugins of Git-geschiedenis uit de bronsite meegenomen.

De bescherming controleert ook dezelfde bron-tabellen/URL en bestaande doelmappen. Een gedeeltelijk mislukte late stap laat een onvolledige overdracht achter en verwijdert geen bestaand project. Installatie is geen afgeronde formulier- of taalconfiguratie: Fluent Forms kan zelf voorbeeldformulieren maken; Polylang-talen, centrale inhoud en vertalingen blijven projectwerk. De volledige proef, grenzen en opdrachten staan in docs/STARTSCRIPT.md. De normale basiscontrole heeft 72 checks zonder fouten; alle suites in de werkelijk gegenereerde klantkopie slagen eveneens.


## Figma-startcheck — 1.11.0

De vaste werkwijze staat in docs/FIGMA-STARTCHECK.md. Het startscript maakt per nieuw project een eigen ONTWERP.md uit docs/templates/ONTWERP.md, met naam, slug, lokale URL en basisversie. Palet, typografie, containers/raster, afstanden, beeldrollen/crops en componenttoestanden blijven expliciete projectkeuzes op de bestaande codebasis. De ONTWERP.md in Blanco zelf is een open voorbeeld; er is voor deze uitbreiding geen Figma-ontwerp aangeleverd.

Een ingevuld ontwerpdocument uit de bron wordt niet gekopieerd; latere PROJECT.md-updates wissen de keuzes niet. Regressies: elf Python-tests slagen, inclusief verse checklist en behoud van ingevulde keuzes; een kopie van de werkelijke themabron is zonder nieuwe dependencies/installatie aangemaakt en geconfigureerd. Die kreeg een eigen open checklist, met ongewijzigde SCSS- en cropconfiguratie. Alle 72 basischecks slagen. Dit is een workflow-uitbreiding; de daadwerkelijke Figma-waarden en visuele vergelijking volgen per nieuwe website.

De korte Python-startscripttests draaien ook in CI. De CodeKit-wachtroutine verwerkt indexmeldingen zowel op stdout als stderr, zodat deze werkelijke CLI-variant het starten van de checklist/documentatie niet onterecht afbreekt.


## Technische oplevercontrole — 1.12.0

Op gebruikersverzoek is punt 4 uitgevoerd: scripts/audit-site.cjs maakt met npm run audit:site een lokaal HTML- en JSON-rapport voor interne links, ontbrekende/kapotte afbeeldingen, beeldgewicht en ontbrekende HTML-afmetingen. Desktop en mobiel gebruiken werkelijk gekozen responsive beelden. De handleiding en grenzen staan in docs/OPLEVERCONTROLE.md. Nieuwe projectkopieën bevatten dezelfde controle; voer die na het vullen uit met eigen URL’s en projectbudgetten.

Blanco is anoniem gecontroleerd op Home, Berichten, Componenten, Over Blanco en Contact: 5 unieke URL’s, 10 paginaweergaven, 8 gecontroleerde links en 36 beeldverwijzingen; 0 fouten en 0 aandachtspunten, zonder bereikte scanlimieten. Het rapport staat lokaal in output/delivery-audit. Dit betreft deze begrensde publieke scope, geen volledige productiegoedkeuring.

De echte browserfixture bewijst negatieve gevallen en uitsluitingen, inclusief kapotte links/beelden, responsive/picture/inlinebeelden, lazy loading, afgeschermde sliderbeelden, achtergrond-URL’s met haakjes, gewicht en scanlimiet. Admin-/actieaanvragen, POST, WebSocket-verbindingen en externe aanvragen bereikten de fixture niet. Alle 73 basischecks/suites slagen. Deze uitbreiding wijzigt geen frontendcomponenten of site-inhoud.


## Video-popup — 1.13.0

Punt 5 is uitgevoerd: de optionele video-strook gebruikt de YouTube-/Vimeo-popup uit Skeletor via de bestaande PhotoSwipe-bundel. De video-module blijft standaard uit; wie die activeert krijgt popupweergave, met een inline codevariant beschikbaar. Eigen voorvertoning is een nieuw optioneel ACF-inhoudsveld. Zonder JS of galerijmodule blijft de normale videolink werken. Geen extra plugin, SDK, licentiesleutel of externe thumbnail.

De providerparser weigert ongeldige hosts, onveilige URL’s en credentials; YouTube gebruikt youtube-nocookie en de vereiste referrer policy. Vimeo-hashes blijven behouden. Alleen de actieve player wordt geladen; sluiten en wisselen stoppen de player. De videohooks blijven ook bruikbaar voor maatwerk met gemengde media, zonder een nieuwe ACF-galerijrepeater toe te voegen.

Alle 74 basischecks/suites slagen. De volledige desktop-/mobielbrowserreeks heeft 23 geslaagde controles en één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Bestaande afbeeldingsgalerij, menu’s, sliders en AJAX blijven slagen; fixtures zijn opgeruimd. Echte YouTube- en Vimeo-video’s speelden aanvullend af in de lokale controlepagina; sluiten verwijderde de player. Een overlap tussen aparte videotitel en uitwijklink is na die visuele controle opgelost. De automatische providerframes zijn nagebootst; externe beschikbaarheid/rechten/toestemming blijven een projectcontrole. Lees docs/VIDEO-POPUP.md.


## Herstel menutoewijzing — 1.13.1

Gebruikersmelding: hoofdmenu niet meer zichtbaar. Menu-inhoud bestond nog, maar de locaties waren door fixture-opruiming op nul gezet. Oorzaak: theme_mod_nav_menu_locations werd ook in de CLI gefilterd; wp_delete_nav_menu schreef die tijdelijke locaties terug. Bridge beperkt tot webaanvragen; cleanup bewaakt ongefilterde opgeslagen locaties. Blanco hoofdnavigatie (3) en footernavigatie (4) zijn op hun bestaande locaties teruggezet. Geen menu-items gewijzigd. Zie BROWSERTESTS.md.
