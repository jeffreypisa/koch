# Blanco 1.4.0 — footer, beelden en sliderafwerking

30 oktober 2026. De aanvullende Skeletor-vergelijking is uitgewerkt. Eerdere controles blijven hieronder behouden.

## Geautomatiseerd

- PHP-syntax: 24 bron-/componentbestanden gecontroleerd.
- smoke.php: 28 rendercontroles, inclusief behoud van img-fluid bij een kaartclass, 3:2/3:4-boxen en het buiten Bootstraps dropdownselector houden van eigen megamenupanelen.
- presentation.php: 34 controles geslaagd. content.php: 40 controles geslaagd. quality.php: 21 controles geslaagd, inclusief geometrie van de nieuwe 3:2- en 3:4-crops, behoud origineel en responsive afgeleiden.
- SVG: 38 controles geslaagd; filterhiërarchie-/relatietest geslaagd.
- Negen Node-suites geslaagd. Nieuw: test-slider-layout.cjs voor de tweezijdige 72px-pijlruimte, smalle fallback, trackhoogte, begin/einde en gelockte bediening. Headerregressie uitgebreid met eigen megamenu-pijltjes/Escape, behoud van Tab, invoervelden en sneltoetsen. De bestaande 108 header-mode/viewport/scrollcontroles blijven slagen.
- Alle twaalf asset-entrypoints gebouwd via CodeKit, plus bijgewerkte documentatie. Geen bouwfouten; zeven Sass-waarschuwingsgroepen. Na de gevonden menu-interactie zijn main.js en main.css gericht opnieuw gebouwd. Geen gegenereerde bestanden handmatig gewijzigd.
- Releasecontrole tegen d0d09880dfcb6c51c1c1c446b29afe08729ba25f geslaagd. Bron-Skeletor niet gewijzigd.

## Footer

Eigen tijdelijke lege pagina op drie viewports, elk met static/fixed/reveal-header:

| Viewport | Gemeten onderkant footer in alle drie standen |
| --- | --- |
| 1440 × 1000 | 1000px |
| 390 × 844 | 844px |
| 768 × 600 | 600px |

Geen horizontale overloop. Ook met de themascripts uitgeschakeld bleef de footer op 1000px bij een schermhoogte van 1000px. Dit is een thematerugvalcontrole; de gehele browser-JavaScript-engine is niet uitgeschakeld.

Home, Contact, Berichten, detail en 404 zijn op 1440px en 390px opnieuw gecontroleerd: footer aan het documenteinde, één H1 en geen horizontale overloop. Lange inhoud blijft normaal doorlopen tot de footer; de footer bedekt geen inhoud.

## Beelden en sliders

De oorspronkelijke fout is gemeten: card-img-top zonder img-fluid renderde 356px breed en 1200px hoog, met object-fit:fill. Na correctie werd hetzelfde kaartbeeld circa 356 × 237,33px (3:2) met cover. De portretvariant is in een tijdelijke configuratie gemeten op ongeveer 0,7500 breedte/hoogte (3:4). Geen blijvende portretkeuze in de demo opgeslagen; de standaard is 3:2.

Sliders bekeken op 390/768/992/1440px. Op desktop heeft de actieve horizontale track een transparante mask met 24px randverloop; de inhoudskantlijn blijft gelijk. Mobiele sliders hebben geen desktopmask. Een mobileOnly-slider wordt vanaf 768px een raster zonder mask of bediening. Een gelockte slider heeft geen mask/bediening. Bij voldoende ruimte staan pijlen naast de track; op de desktopgrens blijven ze onder de kaarten. Trackhoogte en pijlpositie zijn daadwerkelijk gemeten.

Toetsenbordfocus naar een kaartlink schakelde het mask uit. Het screenshot tijdens de slidebeweging toont de zachte randen en herstelde beeldvormen: output/qa/blanco-1.4-slider.jpg (lokaal, buiten distributie). Galerij geopend en gesloten na de body-/footerwijziging.

## Aanvullend gevonden en hersteld

- Op 992px veroorzaakten verborgen megamenugutters 2px documentoverloop. Het paneel is horizontaal begrensd zonder verplaatsing van de inhoudskantlijn. Daarna ook geopend en met toetsenbord bediend zonder overloop.
- Tijdens de menucontrole bleek een botsing tussen eigen megamenupanelen en Bootstraps gedelegeerde dropdown-keyhandler. Alleen bubbling afvangen was onvoldoende, omdat Bootstrap eerder luistert. Eigen panelen gebruiken nu een eigen herkenning met dezelfde via Sass geërfde opmaak; hoogte-/paneelwissel-/sluitselectoren zijn meegenomen. ArrowDown/ArrowUp werken binnen het paneel; Escape sluit en herstelt focus. Na de definitieve correctie geen nieuwe consolefouten in deze retest.
- Gewone dropdown met ArrowDown/Escape en takeover openen/sluiten/focusherstel daarna eveneens in de browser gecontroleerd, zonder nieuwe consolefouten.

De tijdelijke lege pagina en controleplugin zijn na afloop verwijderd. De standaardheader is mega_dropdown/reveal; de standaardkaart is 3:2.

## Grenzen

Geen fysieke Safari-/touchcontrole, visuele controle van een aangemelde adminbalk, volledige toegankelijkheidsaudit of echt Figma-ontwerp uitgevoerd. De vaste WordPress-toolbarhoogtes zijn in CSS verwerkt; afwijkende toolbars vragen eigen controle. Nieuwe lettertypen, schaduwen, hero-lagen, plugins en echte foto’s blijven projectspecifiek te beoordelen. Deze ronde testte de afwerking en behoudt de bestaande modulegrenzen.

---

# Blanco 1.3.0 — opbouwcontrole

30 oktober 2026. De herbruikbare opbouwlogica is toegevoegd en gecontroleerd; eerdere controles blijven hieronder als historie staan.

## Geautomatiseerd uitgevoerd

- PHP-syntax: 24 bron-/componentbestanden geslaagd.
- smoke.php: 25 rendercontroles, inclusief beeld zonder tekstkolom en beeldkaart zonder lege binnenruimte.
- presentation.php: 34 onafhankelijke controles. Expliciet false/0/lege selectie en overerving, lege stroken/collecties, ontbrekend beeld, onderbroken vlakken, twee kaarten in twee kolommen, sliderbediening uit/mobiel/desktop, mobileOnly-breakpoints, slotstroken binnen main, één H1 bij zichtbare/verborgen hero, bewerkbare 404/archief-/resultaatteksten.
- content.php: 40 integratiecontroles geslaagd. quality.php: 19 integratiecontroles geslaagd. SVG: 38 controles geslaagd. Taxonomie-/relatiefilterhiërarchie geslaagd.
- Alle acht bestaande Node-regressies geslaagd, inclusief 108 header-mode/viewport/scrollcontroles plus hoogte/sluiten, filterinteractie, laadmodi, URL-herstel, inhoudsnavigatie, hero-motion, tekstanimatie en meldingenbalk.
- Alle twaalf CodeKit-entrypoints gebouwd zonder fouten; zeven Sass-waarschuwingsgroepen over bestaande/gebruikte Sass- en Bootstrap-conventies. Laatste wijziging aan tekstmarges opnieuw gebouwd in main/editor. Geen gegenereerde uitvoer handmatig aangepast.
- Releasecontrole tegen 070dc19e388688c9b1062a25898a7542aa0f25ce geslaagd; Skeletor-bron niet gewijzigd.

## Browsermetingen

Tijdelijke route met echte ACF-stroken op 390, 768 en 1440px:

| Geval | Mobiel | Tablet | Desktop |
| --- | --- | --- | --- |
| Gelijke witte vlakken, inclusief expliciet wit na transparant | tweede bovenruimte 0px | 0px | 0px |
| Verschillend vlak | 48px | 64px | 80px |
| Achtergrond als onderbroken gemarkeerd, en strook erna | 48px | 64px | 80px |
| H2 uit gedeelde schaal | 28,36px | 32,86px | 38px |
| Mobile-only slider | slider | raster met 2 kolommen | raster met 3 kolommen |

De lege tekststrook verdween uit de DOM en onderbrak de echte aangrenzende stroken niet. Zonder afbeelding verscheen geen lege beeldkolom. Op het grijze vlak kregen kaarten een wit vlak. Bij uitgeschakelde bediening waren geen knoppen-/dotswrappers aanwezig; bij een desktopraster stond de bediening op display:none. Geen horizontale overflow op de drie maten; de tabel bleef binnen haar eigen breedte.

Aanvullend zonder themascripts op de tijdelijke route: no-js bleef actief, alle vier kaarten per slider stonden in een leesbaar raster, geen niet-werkende bediening en geen horizontale overflow. Dit controleert de thematerugval; de volledige browser-JavaScript-engine is niet uitgeschakeld.

De echte componentenpagina: volgende-pijl bereikte de laatste groep en werd disabled; accordion opende en de laatste antwoordalinea had 0px ondermarge. Het mobiele Techniek-filter gaf via AJAX de drie juiste berichten terug. Geen consolefouten waargenomen tijdens die controles.

Home, Over Blanco, Componenten, Berichten, detail, Contact en 404 zijn op 1440px en 390px opnieuw gecontroleerd: steeds één H1 binnen main en geen horizontale overflow. Het mobiele-slider-/desktoprastervoorbeeld staat op Componenten, vóór de afsluitende CTA.

Screenshot van de afstandscontrole: output/qa/blanco-1.3-opbouw.jpg, lokaal en buiten distributie. Tijdelijke pagina en controleplugin na controle verwijderd; geen tijdelijke ontwerpvelden in het klantenschema toegevoegd.

## Grenzen

De onderbrekingsmeting gebruikte de expliciete overlaymarkering, geen nieuwe foto-/videohero. Custom Figma-lagen moeten dezelfde declaratie of bekende laagmarkup gebruiken. Geen fysieke Safari-/touchcontrole, volledige toegankelijkheidsaudit, tekstzoomcontrole, handmatige bewerking van alle nieuwe Website-inhoudvelden of echte plugin-/formulier-/videokoppeling uitgevoerd. De huidige demo is een componentencatalogus en geen definitief Figma-ontwerp. Nieuwe composities, kleuren, schaduwen en plugins blijven projectspecifiek te controleren.

---

# Blanco 1.2.0 — uitgevoerde controle

30 oktober 2026. Tweede Skeletor-audit uitgewerkt in het zelfstandige Blanco-thema. De resultaten hieronder zijn uitgevoerd; eerdere resultaten blijven onderaan behouden als historie.

## Automatische controles

- PHP-syntax: 23 bron-/componentbestanden geslaagd.
- smoke.php: 23 rendercontroles, inclusief alle basisstroken, twee onafhankelijke sliders, volledige pagina/single/404, drie menuvarianten, responsive media en nieuwe contain/caption/lightbox-output.
- content.php: 40 onafhankelijke integratiecontroles met tijdelijke berichten, termen en gebruikers. Collectieselectie/volgorde/lege toestand/publicatie/wachtwoord, artikeldata, delen, embedvalidatie, redacteur versus abonnee, gekoppeld/kopie/cycli, gebruiksbeveiliging, afhankelijk zoekindexeren en cacheverversing, ACF-modelscheiding en assetcache.
- quality.php: 19 integratiecontroles voor queryscope, datumsortering, tellingen, ranges, zoeken, echte croppixels, behoud origineel, responsive varianten en native fallback.
- test-svg-uploads.php: 38 controles geslaagd.
- test-filter-hierarchy.php: taxonomie-/relatielogica, onafhankelijke takken, reset, publicatiegrenzen en filtermarkup geslaagd.
- Acht Node-regressies geslaagd: header (108 mode/viewport/scrollcontroles plus hoogte/sluiten), filterinteractie, laadmodi, URL-herstel, inhoudsnavigatie, hero-motion, Unicode-/woordanimaties en meldingenbalk. Alle acht opgenomen in CI.
- CodeKit: twaalf entrypoints gecontroleerd. Bestaande Sass/Bootstrap-deprecatiewaarschuwingen; geen bouwfouten. Nieuwe editor-/forms-/motion-output gecompileerd, niet handmatig aangepast.
- Releasecontrole tegen 249499ca923c1d3f574d888bc7bfb7a2671cd4d8 geslaagd. Skeletor-bron niet gewijzigd.

## Browser

Desktop 1440×1000 en mobiel 390×844. Home, Componenten, Berichten, detail en Contact zonder horizontale overloop. Desktop ook Over Blanco en 404 bekeken. Megamenu met ArrowDown geopend en Escape gesloten; mobiel geopend en met Escape gesloten met focusherstel op de knop. De overige menu-/scrollvarianten zijn via bronregressies en rendercontroles opnieuw gecontroleerd, niet alle combinaties opnieuw handmatig doorlopen.

Tijdelijke pagina: inhoudsnavigatie met H2/H3, dubbele koptitels met unieke ankers, hashwijziging en focus naar de gekozen kop, mobiele select, collectie als Swiper, dezelfde/verschillende strookvlakken en handmatige meldingenwissel. Headerhoogte inclusief balk gemeten: 156px, gelijk aan de CSS-offset. Verborgen desktop-megamenupanelen veroorzaakten eerst 4px mobiele overloop; breakpointzichtbaarheid gecorrigeerd en opnieuw zonder overloop gemeten.

Artikel: breadcrumbs met Berichten-link, actieve archiefmenulink zonder onterecht aria-current, datum/leestijd, taxonomielink naar filterbaar archief en gerelateerde kaarten. Geen lege auteursnaam tonen. Berichtenfilter Techniek leverde de drie juiste berichten via AJAX en een deelbare array-URL. Geen consolefouten tijdens deze controles.

Componenten bevat nu een echte berichtencollectie vóór de afsluitende CTA. Tijdelijke browsercontrolepagina en routegebonden controleplugin na afloop verwijderd. Screenshot: output/qa/blanco-1.2-artikel.jpg (lokaal, buiten distributie).

## Lokaal WordPress-onderhoud

wp-admin vroeg bij de laatste controle om de database-update van de reeds aanwezige WordPress 7.1.4. Eerst een afgeschermde lokale export naar /tmp/blanco-before-wp-db-upgrade.sql gemaakt; daarna database 57155 → 61833 bijgewerkt. Geen WordPress-codeupdate uitgevoerd. wp-admin verwijst nu correct naar het loginformulier.

## Grenzen

Geen fysieke Safari-/touchcontrole, volledige toegankelijkheidsaudit of handmatige adminbediening van cropeditor/sjabloonpopup/Website-inhoud in deze ronde. Geen formulierplugin, mailverzending of echte externe videoweergave getest. Geen SiteGround-server, echt Figma-ontwerp, WooCommerce, agenda of meertaligheid beschikbaar. Optionele motion/autoplay zijn functioneel in de regressies gecontroleerd; nieuwe Figma-composities vragen hun eigen visuele controle. Deze basis bespaart herhaald componenttestwerk, maar is geen garantie voor nog te bouwen ontwerpen of pluginintegraties.

---

# Controle-uitkomsten — Blanco 1.1.0

Datum: 30 oktober 2026. Lokale site: https://blanco.tst:8890. De eerdere controle van 1.0.1 is bewaard in QA-1.0.1.md. Bron en bewuste adapters: SKELETOR-HERGEBRUIK.md.

## Geautomatiseerde controles

- tests/smoke.php: 22 geslaagde render-/basiscontroles, waaronder de zes stroken, complete templates, unieke IDs, veilige knoplinks, responsive beelden en afwezigheid van Thema-opties. De renderfixtures worden door de test zelf gemaakt; bestaande demopagina’s of menu-ID’s zijn niet nodig.
- tests/quality.php: 19 geslaagde WordPress-integratiecontroles met tijdelijke inhoud. Openbare typen en batchgrenzen; geen privé-/wachtwoordresultaten; geen door de aanvraag afgedwongen type/template/limiet; gelijke datums zonder dubbele pagina-items; bruikbare links zonder AJAX en paginalinks in pages-modus; hiërarchie en onafhankelijke tellingen; getal- en datumranges; ACF-tekst zoeken en titelprioriteit; malformed invoer; onbekende overzichten; daadwerkelijke uitsnedepixels, niet opschalen, origineel behouden en srcset/afmetingen via de afbeeldingshelper.
- tests/test-header-scroll.cjs: 108 controles voor headerstand, viewport, scroll en mobiele menustatus, plus eenmalige hoogtetelling, veilige paneelsluiting en reduced motion.
- tests/test-filter-interaction.cjs: hiërarchie, onafhankelijke takken, herstel van selecties, wissen, uitklappen en terugkeer van eerder lege opties.
- tests/test-archive-loading.cjs: knop en automatisch bijladen, één aanvraag tegelijk, niet overslaan na fouten, opnieuw proberen, stoppen aan het einde en bescherming tegen een laat oud filterantwoord.
- tests/test-filter-url.cjs: meerdere categorieën blijven arrays in deelbare URL’s, zoekterm/sortering blijven behouden en technische velden verdwijnen uit de URL.
- tests/test-filter-hierarchy.php: daadwerkelijke WordPress-taxonomie- en relatiequeries, onderliggende items, tellingen zonder privé-inhoud en Twig-controls.
- tests/test-svg-uploads.php: 38 controles voor rollen, MIME/inhoud en het verwijderen van scripts, onload, javascript-URL’s en externe verwijzingen.
- Echte openbare AJAX-route gecontroleerd: ongeldige nonce geeft 403; onbekend overzicht geeft 400; verzoek om onbeperkte batch/ander type/template blijft begrensd op 12 geconfigureerde berichten; Techniek-filter geeft drie juiste kaarten.

Tijdelijke posts, taxonomieën en de crop-testafbeelding worden door de tests opgeruimd. Alleen de neutrale demonstratie-inhoud blijft op blanco.tst staan.

## Browsercontrole

Desktop 1440 px en smal mobiel 390 px:

- Megamenu met de bestaande styling, intro/CTA, open/dicht via toetsenbord, wisselen van panelen en Escape.
- Gewone dropdown met klikbediening en vaste header; fixed staat meteen bij paginaladen vast.
- Takeover op desktop en mobiel, primaire/secundaire menu’s, openen/sluiten, Tab-begrenzing en Escape met focusherstel.
- Mobiele menupanelen tot een derde niveau, Terug, focusverplaatsing, begrenzing en sluiten met herstel naar de hamburger.
- Reveal-header op de lange componentenpagina: omlaag is sticky/hidden; omhoog is sticky/visible. Geen horizontale overflow.
- AJAX-categorieën, zoekterm, wissen en nulresultaten. Twee categorieën blijven na herladen geselecteerd; 13 resultaten laden als 13 unieke kaarten.
- Sitebreed zoeken op ‘Van ontwerp’ vindt de homepage via ACF-inhoud. Dezelfde zoekterm op het berichtenoverzicht blijft tot berichten beperkt en geeft daar nul resultaten.
- Galerij opent, navigeert en sluit met knop/Escape. De overgenomen laagcorrectie zet de lightbox op 11010 boven de mobiele knop op 10010. Geen nieuwe browserconsolefouten.
- De bestaande slider-/accordionbasis blijft via rendercontroles aanwezig; de componentenpagina is opnieuw op desktop en mobiel bekeken.

De standaardconfiguratie is na de variantcontroles hersteld naar mega_dropdown, hover en reveal.

## Bouw en bron

PHP-syntaxcontrole en de relevante JavaScript-/CodeKit-builds zijn uitgevoerd. Sass geeft bestaande import-/Bootstrap-verouderingswaarschuwingen; buildfouten worden vóór oplevering opgelost. Er zijn geen runtimeverwijzingen naar de Skeletor-map of diens databaseopties. Alle overgenomen functionaliteit staat zelfstandig in Blanco.

Menu- en strookinhoud blijft in WordPress/ACF. De lokale demo heeft noindex en een mailblokkade buiten het thema. Er is geen productiepublicatie uitgevoerd.

## Grenzen

- Hoverlogica en overgangsregels zijn uit de bron behouden; de live bedieningscontrole gebruikte klik en toetsenbord. Geen afzonderlijke fysieke touch-/Safari-apparaattest.
- De cropeditor is qua serverrechten/versiecontrole beoordeeld en geometrie/beeldoutput is getest. De ingelogde mediabibliotheek en cropdialoog zijn nog niet visueel bediend.
- Geen volledige toegankelijkheidsaudit. Reduced motion is via de headerregressie en bron/CSS gecontroleerd, niet met een aparte browser-media-emulatie. Zonder-JavaScript-navigatie en inhoud hebben een fallback, maar zijn niet met uitgeschakelde JavaScript in de browser doorlopen.
- Geen echt Figma-ontwerp, WooCommerce, agenda, formulier of meertalige integratie getest. Zulke concrete projectaanpassingen blijven eigen controles nodig hebben.

## Bewijs

Screenshots worden lokaal onder output/qa/ bewaard en niet in Git opgenomen. Voor de nieuwe basis zijn onder meer megamenu, takeover en AJAX-resultaten vastgelegd. De Node-regressietests zijn ook aan de CI-workflow toegevoegd. De WordPress-tests blijven lokaal in een geïsoleerde WordPress-context draaien. De code bevat de blijvende regressietests, zodat volgende projecten de generieke techniek opnieuw kunnen controleren zonder alle interacties handmatig opnieuw uit te vinden.

## 1.5.0 — Website-inhoud, 30 oktober 2026

- 20 nieuwe WordPress-controles: rollen, echte inhoudsopslag, meerdere onderdelen, repeaters, actieve modules, behouden verborgen waarden, onbekende top-/subvelden, geen gedeeltelijke opslag en formuliermarkup. Tijdelijke gebruikers en inhoud opgeruimd.
- Nieuwe JS-regressie: tabbladen, toetsenbordnavigatie, URL, onopgeslagen wijzigingen, onthullen van fouten en waarschuwing na mislukte validatie. Aangesloten op CI.
- Bestaande contenttest (40) en presentatietest (34) slagen. PHP-syntax, JS-syntax en diff gecontroleerd.
- Chrome op de echte ingelogde beheersessie: vormgeving, groepen openen, tabwissel met behouden invoer, ongeldig e-mailadres op ander tabblad, automatisch terugkeren naar foutveld en daarna succesvol Alles opslaan. Oorspronkelijke e-mailwaarde hersteld vóór opslag. Home/End navigeren naar het eerste/laatste tabblad. Mobiele weergave gecontroleerd op 390 × 844; tabs staan boven de inhoud en de opslagbalk blijft bruikbaar. Tijdelijke schermgrootte teruggezet.
- De browser meldde één WordPress-viewtransitionfout tijdens de eerste paginawissel; validatie en opslag werkten daarna. Geen volledige hertest van alle frontendfuncties of alle rich-text-/linkdialooghandelingen voor deze adminwijziging.

## 1.5.1 — Geen standaardblog of reacties, 30 oktober 2026

- Blanco-site gecontroleerd vóór opschonen: 15 standaardberichten (waarvan één auto-draft) en één reactie. Alles naar de prullenbak; daarna nul niet-verwijderde standaardberichten en nul niet-verwijderde reacties. Drie menuverwijzingen naar de voormalige blogpagina verwijderd; de pagina en media behouden. Blogpagina losgekoppeld, bestaande discussiestatussen gesloten.
- 11 WordPress-basiscontroles slagen: publieke type-/zoekselecties, creëren via beheer, comment-/pingstatus, editorondersteuning, REST-collecties en detailroutes, XML-RPC en behouden site-eigen collecties.
- Content 40, presentatie 34, query-/AJAX-kwaliteit 21 en render 28 controles slagen. De tests gebruiken eigen typen en maken zelf de benodigde gerelateerde items aan; geen afhankelijkheid van verwijderde demo-posts. Een waarschuwing bij lege ACF-archiefintroducties is hersteld.
- Chrome ingelogd: Website-inhoud blijft bereikbaar; Berichten en Reacties ontbreken in het menu en de reactieknop ontbreekt in de beheerbalk. Componentenpagina rendert de resterende normale demo-stroken en sliders. Geen volledige herhaling van alle menu-/sliderinteracties nodig voor deze PHP-/inhoudswijziging.

## 1.5.2 — Geen Gutenberg, 30 oktober 2026

WordPress-basistest: 15 controles slagen, inclusief uitgeschakelde blokeditor voor pagina’s, bestaande inhoud en een eigen REST-geschikt type met editorondersteuning; klassieke widgets en gewone editorondersteuning blijven behouden. PHP-syntax en releasecontrole slagen. In Chrome is de bestaande pagina Componenten geopend: klassieke titel-/publiceerinterface, gewone teksteditor en ACF Pagina-inhoud met de bestaande stroken aanwezig. Geen inhoud gewijzigd of opgeslagen voor deze controle. Ook de blok-site-editor is uit het menu gehaald en de directe beheerroute is gesloten. Geen frontendwijzigingen.

## 1.5.3 — Normale tekstweergave, 30 oktober 2026

De globale frontend-editorstylesheet is afgekoppeld van TinyMCE. Op de echte Blanco-bewerkpagina in Chrome is de normale WordPress-stijl gecontroleerd: Georgia 16px, regelhoogte 24px en tekstmarges 9px/10px. Het tekstvak, de bestaande tekst en ACF-stroken blijven aanwezig; niets opgeslagen of overschreven. Er staat een bestaande nieuwere autosave klaar; die is ongemoeid gelaten. De WordPress-basistest slaagt met 16 controles, inclusief het ontbreken van de frontend-reset in de editor. PHP-syntax en releasecontrole slagen. Geen frontendwijziging of assetbuild nodig: uitsluitend het laden van de bestaande stylesheet is verwijderd. De alternatieve Patterns-ingang naar de reeds gesloten blok-site-editor is ook verborgen.

## 1.5.4 — Sliderpijlen, 30 oktober 2026

CodeKit heeft uitsluitend de sliderstylesheet opnieuw gebouwd; build geslaagd met de bestaande Sass-importdeprecatiewaarschuwing. De bestaande slider-layoutregressie slaagt. Op Componenten in Chrome zijn de echte begin- en eindstand gecontroleerd: terug is hidden/disabled aan het begin, vooruit hidden/disabled aan het einde. Terugnavigatie maakt vooruit weer zichtbaar. De bestaande slider met één kaart blijft zonder bediening. visibility:hidden houdt de knopruimte vast en verwijdert de onbruikbare knop uit de zichtbare/toegankelijke bediening. Geen JS- of inhoudswijziging.

## 1.6.0 — Websitebeheer, 30 oktober 2026

Emonks Dashboard/Websitebeheer 1.1.2 geïnstalleerd en geactiveerd als zelfstandig runtimepakket (129 bestanden, zonder Git/sitegegevens). De pluginbron bleef ongewijzigd. De zelfstandige plugintest slaagt met 26 controles; de Blanco-integratietest met 19 controles voor beheerder, redacteur, abonnee, dashboardrendering, inhoudslinks en moduleafhankelijke hulp. Tijdelijke testgebruikers opgeruimd. PHP-syntax en releasecontrole slagen.

In Chrome ingelogd: klantdashboard, snelkoppeling Websitegegevens aanpassen, handleidingenoverzicht en handleiding Algemene websitegegevens wijzigen zichtbaar met de juiste Blanco-link. Geen sjabloonhandleiding bij uitgeschakelde module en geen uitleg over de nog ontbrekende centrale geschiedenisfunctie. De browsercontrole is uitgevoerd als beheerder; redacteursrechten zijn via de integratietest gecontroleerd. Geen bureauprofiel of footercredit ingesteld en geen inhoud opgeslagen.

## 1.7.0 — Geschiedenis, cache en datumkolommen, 30 oktober 2026

- 19 geschiedenis-/cachecontroles slagen: auteur, ongewijzigd opslaan, gezamenlijk herstel, herstel als nieuwe wijziging, stale/conflicterend herstel, actuele ACF-validatie, lege repeaters, rechten, ontbrekende (sub)velden/keuzes, uitgeschakelde module, ander inhoudsdocument en eenmalige cacheverversing. De SiteGround-functie is met een lokale testfunctie gecontroleerd; geen werkelijke SiteGround-servercache op MAMP.
- 8 datumcontroles slagen: echte veldtypen, labels, sorteerbaarheid, beide richtingen, ontbrekende datums, dubbele metadata, geldige/ongeldige kalenderdatums. Getest met een tijdelijk eigen type en schema, niet met een verzonnen permanent Agenda-type.
- Bestaande Website-inhoudtest (20) en Websitebeheer-test (19) slagen met de nieuwe opslagroute en herstelhandleiding.
- Chrome: tijdelijke wijziging aan uitsluitend de 404-titel opgeslagen, in Geschiedenis vergeleken en via Deze wijziging terugdraaien hersteld. Oorspronkelijke lege titel behouden; zowel wijziging als herstel staan als twee herkenbare controlevermeldingen in het log. Geen andere site-inhoud aangepast.
- PHP-syntax en releasecontrole slagen. De datumsortering gebruikt de bestaande Skeletor-SQL; de namespace-adapter is tijdens de tests gecorrigeerd. Geen frontend-/assetwijziging. De browsercontrole van geschiedenis is als beheerder gedaan; redacteur en abonnee zijn in integratietests gecontroleerd.

## 1.7.1 — Cropper-handleiding en nieuwe sites, 30 oktober 2026

De bestaande crophandleiding in Websitebeheer is verduidelijkt en in Chrome gecontroleerd. De bronketen van Components::image naar ImageCrops::presentation/variants en de actuele rolconfiguratie zijn nagezien: expliciete verhouding → beeldrol; eigen uitsnede → focuspunt → midden. De nieuwe projectdocumentatie beschrijft ook de grens tussen srcset-resolutie en een afzonderlijke mobiele compositie. tests/quality.php slaagt met 21 integratiecontroles, inclusief croppixels, focuspunt, origineelbehoud, 3:2/3:4 en helperaansluiting. Geen croplogica, bestaande crops of pagina-inhoud gewijzigd.

## 1.8.0 — Volledige basiscontrole, 31 oktober 2026

De actuele samenvatting, bevindingen, exacte testscope en productiegrenzen staan in AUDIT-2026-10-31.md. Alle 67 controles/suites van scripts/verify-starter.py slagen: 42 PHP-syntaxchecks, twaalf Node-suites, twaalf WordPress-suites en releasemetadata. Alle 39 Twig-templates compileren. Alle twaalf entrypoints zijn met CodeKit gebouwd; gerichte herbouw na fixes is eveneens geslaagd. Gevonden en hersteld: mobiele beheerbalk-overlap, fatale ongeconfigureerde archieven en de open standaardblogfeed. LightGallery is op gebruikersverzoek vervangen door PhotoSwipe (MIT), inclusief live desktop-/mobiele controle van de gebruikte galerijfuncties.

De echte AJAX-proef gebruikte tijdelijke eigen typen en controleerde filtering, URL-herstel en bijladen; de privé-/wachtwoorditems bleven buiten de resultaten. Tijdelijke plugin, acht items en twee termen zijn verwijderd. De opgeruimde site is opnieuw gecontroleerd. De lokale demonstratie blijft noindex. Nieuwe projecten volgen START-NIEUWE-SITE.md; geen productiehosting, fysieke iOS/Android-test of aanvullende pluginintegratie certificeren op grond van deze basiscontrole.


## Blanco 1.9.0 — automatische browsercontrole, 31 oktober 2026

Playwright: 19 geslaagd, één niet-toepasselijke desktop-uitvoering van de mobiele beheersbalktest overgeslagen. Dekking en reproduceerbare opdrachten: BROWSERTESTS.md. De takeover-focusproef is extra zes keer geslaagd. De bestaande basiscontrole: 69 checks/suites, nul fouten. De browserreeks en PHP-integratietests horen na elkaar te draaien. De tijdelijke testinhoud, media, menu’s, gebruiker, mu-plugin en systeemstatus worden na afloop opgeruimd; eventuele fouten krijgen screenshots en traces in het niet-gecommitte output/playwright-rapport. Een nieuwe site moet het eigen ontwerp en de werkelijk gebruikte plugins/hosting aanvullend controleren.


## Blanco 1.10.0 — startscript

Negen Python-regressies voor schone kopie, benodigde PHP-bron, behoud van ACF-/namespace-/lockdata, optionele formuliermodule, nieuwe projectverwijzingen, geen overschrijven, symlinks/omgevingsbestanden/databases uitsluiten en bron-/doelbescherming. De volledige basiscontrole slaagt met 72 checks/suites. Een echte nieuwe lokale WordPress-installatie is met het script opgebouwd, inclusief twaalf CodeKit-builds en de gekozen plugins; alle suites op die klantkopie slagen. Lege Home, Home-menu, noindex, forms-module, pluginactivatie, nieuwe URL/naam en HTTP 200 zijn afzonderlijk gecontroleerd. Geen echte mailverzending, vertaling of talenconfiguratie uitgevoerd. Opruiming en verdere details: STARTSCRIPT.md.


## Blanco 1.11.0 — Figma-startcheck

Alle 72 basischecks slagen. De Python-startscripttests hebben elf geslaagde gevallen, waaronder het vers aanmaken van ONTWERP.md en het behouden van bestaande projectkeuzes bij herhaalde overdracht. Een echte schone themakopie kreeg projectnaam/slug/URL/versie en open Figma-keuzes; hashes van de ontwerp-SCSS, typografieschaal en cropconfiguratie bleven gelijk. Lokale documentatielinks zijn gecontroleerd. Voor de starter is geen Figma-ontwerp aangeleverd of automatisch ingevuld; de visuele ontwerpvergelijking blijft projectwerk volgens FIGMA-STARTCHECK.md.


## 1.12.0 — technische oplevercontrole, 31 oktober 2026

- 73 basischecks/suites geslaagd, 0 fouten; inclusief de nieuwe browserloze auditregressies.
- Expliciete browserintegratie met tijdelijke loopbackservers geslaagd: desktop/mobiel, negatieve link-/beeldgevallen, responsive selectie, lazy/clipping, CSS-achtergronden en scanlimiet. Geen POST-, admin-/actie-, WebSocket- of externe aanvragen aangekomen. Tijdelijke servers en fixturebestanden opgeruimd.
- Werkelijke Blanco-scan: 5 unieke URL’s, 10 desktop-/mobielweergaven, 8 links, 36 beeldverwijzingen; 0 fouten, 0 aandachtspunten, geen scanlimieten bereikt. De losstaande pagina Berichten was expliciet als startpad toegevoegd.
- HTML-rapport visueel nagekeken; bevat scope, tellingen, filters en paginastatussen. JSON staat ernaast in output/delivery-audit. Alleen anonieme publieke pagina’s gecontroleerd; productie, formulierverzending, echte apparaten en projectspecifieke toegankelijkheid blijven aparte opleverchecks.


## 1.13.0 — video-popup, 31 oktober 2026

- 74 basischecks/suites geslaagd. De bestaande inhoudssuite heeft nu 45 controles, inclusief popup/inline, titel-escaping, providerweigering en Vimeo-hash. Nieuwe Node-suite controleert lazy activatie, referrer policy, geen dubbele player en opruimen op slidewissel/sluiten.
- Volledige browserreeks: 23 geslaagd, één bewuste desktop-skip van de mobiele beheerbalktest. YouTube/Vimeo met en zonder poster, 16:9, player pas bij openen, sluiten/heropenen, focusherstel en directe link zonder JS. De frames zijn in deze reeks deterministische fixture-antwoorden. Tijdelijke WordPress-inhoud en bridge opgeruimd.
- Echte providers aanvullend via de lokale output/qa-controlepagina bekeken: beide speelden af; bij sluiten werd src gewist en daarna de popup verwijderd. Dit is geen bewijs voor andere video’s, providerrechten, domeinen of toestemmingsopzetten.
- CodeKit bouwde main.scss, gallery.scss en gallery.js zonder fouten; bestaande Sass-deprecatiewaarschuwingen blijven aanwezig. Geen bestaande site-inhoud of module-instellingen gewijzigd.

Na de laatste opmaakcorrectie zijn de zes galerij-/videobrowsercontroles op beide viewports opnieuw geslaagd. De tijdelijke testobjecten zijn ook bij deze gerichte run opgeruimd.


## 1.13.1 — menukoppelingen behouden, 31 oktober 2026

De volledige desktop-/mobielreeks is opnieuw uitgevoerd: 23 geslaagd, één bewuste desktop-skip, fixtures opgeruimd. De werkelijk opgeslagen menulocaties zijn vóór en ná de volledige run vergeleken: exact gelijk (primary 3, footer 4). De cleanup bewaakt de ongefilterde databasewaarden en draait zonder tijdelijke CLI-menufilter. Hoofd- en footermenu daarna ook zichtbaar gecontroleerd in de browser. PHP-syntax en releasecontrole slagen.
