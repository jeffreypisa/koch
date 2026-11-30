# Oplevercontrole

Voer na een build controles uit op homepage, binnenpagina, componentenpagina, daadwerkelijk geconfigureerd eigen overzicht/detail, zoeken en 404, op desktop en smal mobiel.

- Geen PHP-/Twig-fouten of browserconsolefouten.
- Login en wp-admin bereikbaar; geen eigen Thema-optiespagina.
- Inhoud en alle ingeschakelde stroken bewerkbaar; toevoegen, herschikken en opslaan getest.
- Eén h1 per pagina; correcte heading-volgorde.
- Menu werkt met klik, touch, toetsenbord en Escape; submenu-links blijven afzonderlijk bereikbaar.
- Slider met meerdere instanties, drie kolommen op desktop, één mobiel, juiste dots per groep, laatste groep bereikbaar, geen lege bediening bij één item.
- Accordion opent en sluit, met unieke IDs.
- Afbeeldingen hebben alt, width/height en waar mogelijk srcset.
- Geen horizontale overflow; lege resultaten bruikbaar.
- Filter + zoekterm blijven bij paginering behouden. Laad meer dupliceert geen bestaande resultaten en heeft een bruikbare volgende-paginalink zonder JS.
- Focus zichtbaar, contrast en reduced motion beoordeeld.
- Geen uitgaande mail of externe integraties op de demo.

De uitgevoerde controles en resterende beperkingen staan in QA-RESULTATEN.md.

## Vanaf Blanco 1.1.0

Voer de blijvende tests uit: smoke.php, quality.php, test-filter-hierarchy.php en test-svg-uploads.php in WordPress-context; test-header-scroll.cjs, test-filter-interaction.cjs, test-archive-loading.cjs en test-filter-url.cjs met Node.

Controleer na wijzigingen aan navigatie alle drie de menuvarianten, de gekozen hover-/klikinstelling, static/fixed/reveal en mobiele terugknoppen/focus. Controleer na filterwijzigingen ook meervoudige selecties na herladen, URL-scope, tellingen, oude antwoorden, mislukte laadacties en de laatste pagina. Bewaar in een project alleen de echte geconfigureerde berichttypen en velden; de tijdelijke kwaliteitstestmodellen horen niet in productieconfiguratie.

De rendertest maakt eigen tijdelijke fixtures en vereist geen pagina met de naam Componenten. De Node-regressies draaien bovendien in de CI-workflow; PHP-integratiecontroles hebben een WordPress-installatie met ACF Pro nodig.

## Aanvullende regressies 1.2.0

Voer tests/content.php uit in WordPress-context. De test maakt eigen tijdelijke inhoud, termen en gebruikers en ruimt die op. Dit controleert openbare collecties, volgorde/leegte, metadata, delen, videobronvalidatie, sjabloontoegang/kopie/koppeling/cycli, gebruiksbeveiliging, zoekindex en cacheverversing. smoke.php controleert ook caption/contain/lightbox-output.

Node: test-inpage-navigation.cjs, test-hero-motion.cjs, test-character-animation.cjs en test-topbar-slider.cjs. Deze draaien in CI naast de bestaande menu-/filtertests. Bij activering in een Figma-project ook de echte compositie en pluginwerking in de browser testen.

## Presentatie 1.3.0

Voer tests/presentation.php uit in WordPress-context. Deze maakt eigen tijdelijke pagina-/website-inhoud en ruimt die op. Controleer daarnaast in de browser de berekende bovenruimte bij gelijke, verschillende en onderbroken vlakken, leegte zonder afstandsrestant, ontbrekend beeld, kaart-/linkcontrast en mobile_slider op 390px, 768px en desktop. Controleer bij pijlen/dots alle uit-/mobiel-/desktopkeuzes én dat een volledig verborgen bedieningsblok geen ruimte reserveert. Individueel onbruikbare pijlen blijven onzichtbaar met behoud van knopruimte, zodat de andere pijl niet verspringt. Zie OPBOUW.md voor de vaste ontwerpcheck.

## Afwerking 1.4.0

Voer ook Node tests/test-slider-layout.cjs uit (opgenomen in CI): 72px aan beide kanten, fallback op smalle schermen, gemeten trackhoogte, begin/einde en gelockte bediening. smoke.php controleert img-fluid naast kaartclasses en ratio-boxen 3:2/3:4; quality.php controleert de cropgeometrie van beide verhoudingen.

Browser: footer op een lege pagina bij static/fixed/reveal en na vensterresize, plus een lange pagina. Controleer slider op 390/768/992/1440px: mask, desktopraster zonder mask, pijlruimte, focusrand, beeldbreedte/-hoogte en geen horizontale overloop. Bekijk ook de megamenugrens op 992px. Een custom class mag responsief beeldgedrag niet uitschakelen.

## Website-inhoud

Voer `wp eval-file tests/website-content.php` en `node tests/test-website-content.cjs` uit. Controleer bij wijzigingen aan het beheerscherm ook tabs met pijltjestoetsen/Home/End, inklapbare groepen, behouden invoer, Alles opslaan over meerdere tabs, links/repeaters/rijke tekst, foutmeldingen in verborgen groepen, waarschuwing bij onopgeslagen wijzigingen en mobiel. Zie WEBSITE-INHOUD.md.

Controleer bij wijzigingen aan de WordPress-basis ook `wp eval-file tests/wordpress-defaults.php`: post uit publieke selecties, geen post-/comment-REST-routes, comments/pings gesloten en een eigen type nog bruikbaar. De content- en presentatietests gebruiken eigen tijdelijke berichttypen.

De WordPress-basistest controleert ook dat Gutenberg voor pagina’s en eigen typen uit staat, de widgeteditor klassiek blijft en gewone editorondersteuning behouden is. Controleer na wijzigingen een bestaande pagina in wp-admin met de ACF-stroken.

Voer bij wijzigingen aan Websitebeheer tests/workspace.php uit in WordPress-context. Controleer dashboard, Handleidingen en contextuele hulp als beheerder en redacteur; geen beheeracties voor abonnees en geen uitleg voor uitgeschakelde modules.

Voor centrale geschiedenis/cache en datumkolommen: voer tests/content-history.php en tests/date-columns.php uit in WordPress-context. Controleer een volledige opslag/herstelactie in het beheer en behoud de tests op conflicten, rechten, ontbrekende subvelden/keuzes en lege datums. Zie GESCHIEDENIS-CACHE-DATUMS.md.

## Eén opdracht voor de basiscontroles

```sh
python3 scripts/verify-starter.py --wp-path /pad/naar/wordpress --php /pad/naar/php --wp-cli /pad/naar/wp --report /tmp/blanco-controle.json
```

Dit controleert alle eigen PHP-bronnen op syntax, alle Node-regressies, alle WordPress-integratiesuites en releasemetadata. Gebruik een lokale ontwikkel-/testsite met ACF Pro en Websitebeheer actief. De suites maken tijdelijke inhoud, gebruikers en media aan en ruimen die op; voer ze sequentieel uit. De startertests toetsen de meegeleverde veldstructuur. Pas gerichte verwachtingen aan wanneer een project het schema bewust wijzigt; behoud de beveiligings- en gedragscontroles.

De smoke-test meldt dubbele ACF-veldgroepen op groepssleutel, ook als een kopie gedeactiveerd is. Werk bij een schemawijziging het bestaande record bij via ACF-synchronisatie. Vergelijk bij duplicaten de databasekopieën met `acf-json/` en behoud de actuele definitie en alle benodigde veldsleutels. Let erop dat ACF bij het verwijderen van een groep met dezelfde sleutel ook het bijbehorende JSON-bestand kan verwijderen. Controleer na synchronisatie de veldgroepenlijst, de JSON-bestanden en de bewerkschermen.

Het script bouwt geen assets, onderzoekt geen browser en bewijst geen Figma-compositie of werkelijke formulierverzending. Die controles volgen afzonderlijk. De actuele audit staat in AUDIT-2026-10-31.md; oudere QA-resultaten beschrijven uitsluitend hun eigen releasemoment.


Voer bij wijzigingen aan menu’s, header, filters, sliders, galerij of footer ook `npm run test:browser` uit op een lokale WordPress-installatie. De tijdelijke fixtures, installatiepaden, desktop-/mobielscenario’s, rapportage en opruimopdracht staan in [BROWSERTESTS.md](BROWSERTESTS.md). De PHP-/Node-controleopdracht voert deze browsercheck niet automatisch uit.


## Figma-ontwerpkeuzes

Controleer bij een nieuw maatwerkontwerp ook ONTWERP.md volgens FIGMA-STARTCHECK.md: gebruikte Figma-versie/frames, centrale tokenkeuzes, containers, strook-/collectie-/kaartafstanden, beeldrol-ratio-maat-helper-koppelingen en mobiele composities. Leg uitgevoerde visuele controles en open punten in hetzelfde projectdocument vast. Automatische componenttests bewijzen geen overeenkomst met Figma.

De Python-startscripttests controleren ook de verse Figma-checklist en het behoud van bestaande ontwerpkeuzes; ze draaien via scripts/verify-starter.py én in de GitHub-workflow, zonder WordPress-installatie nodig te hebben.


## Publieke links en beeldbestanden

Voer ook de technische oplevercontrole uit volgens OPLEVERCONTROLE.md: `npm run audit:site -- --url <basis-url>`. Het HTML-/JSON-rapport onderscheidt kapotte links/beelden, beeldbudget en ontbrekende afmetingen van onbekende of uitgesloten scope. Kies aanvullende losse pagina’s bewust; beoordeel scanlimieten en waarschuwingen voordat je oplevert. Dit is een afzonderlijke scan naast de PHP-/Node- en functionele browsertests.

- Optionele video: volg VIDEO-POPUP.md; controleer YouTube én Vimeo, eigen poster/geen poster, sluiten stopt geluid, heropenen, toetsenbord/focus, mobiel en gewone link zonder JS. Test de provider ook op het werkelijke domein en met de gekozen toestemmingsoplossing.
