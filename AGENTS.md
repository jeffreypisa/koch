# Werkinstructies Koch Notarissen

## Scope

Dit is een zelfstandig maatwerkstarterthema voor WordPress. Werk uitsluitend in deze themamap en bedoelde WordPress-installatie. Verander Skeletor of Site Factory niet vanuit dit project. Nieuwste expliciete gebruikersfeedback gaat voor.

## Verplichte start

Lees README.md, docs/ARCHITECTUUR.md, docs/SKELETOR-HERGEBRUIK.md, docs/BUILD.md en docs/OVERDRACHT.md. Controleer git-status en actuele WordPress-site voordat je schrijft. Lees bij veldwijzigingen het actuele ACF-schema.

## Bouwafspraken

- Houd veldhulp kort: hoogstens één korte zin en alleen als die iets toevoegt. Laat uitleg weg wanneer label, veldtype of placeholder al duidelijk zijn. Geen herhaling van zichtbare keuzes of lange voorbeelden; validatieregels horen in foutmeldingen.

- Ontwerp vanuit het aangeleverde Figma-ontwerp. Voeg geen Thema-tabblad of algemene ontwerpbouwer toe.
- WordPress/ACF beheert inhoud; SCSS, Twig en codeconfiguratie beheren ontwerp en gedrag.
- Behoud bewezen Skeletor-functionaliteit met bijbehorende markup, styling, gedrag en regressietests. Verwijder alleen de afhankelijkheid van het algemene ontwerppaneel. Vereenvoudig een megamenu, header of AJAX-filter niet tot een nieuwe minimale implementatie. Herkomst: gebruikersfeedback 30 oktober 2026.
- Hergebruik bestaande componenten en Bootstrap-classes, variabelen, utilities en breakpoints. Geen parallel utilitysysteem of BEM-structuur.
- Houd functions.php klein. Beheer componenten in components/, templates in views/ en technische keuzes in config/.
- Nieuwe stroken krijgen inhoudsvelden, een Twig-template en alleen noodzakelijke styling/interactie. Geen willekeurige lokale kleur-, font- of spacingvelden.
- ACF JSON is versiebeheerbare bron voor inhoudsvelden. Synchroniseer schemawijzigingen. Geen klantgegevens of media in het thema.
- Houd per ACF-groepssleutel één veldgroep buiten de prullenbak. Synchroniseer een bestaand record op sleutel en behoud de veldsleutels. Controleer vóór en na wijzigingen of er duplicaten zijn. Vergelijk bij opschonen de definities met de JSON en controleer de opgeslagen inhoud en bewerkschermen.
- Registreer site-eigen inhoudstypen en taxonomieën in `config/content-types.php` van het zelfstandige thema. Gebruik hiervoor geen aparte registratieplugin.
- Gebruik de bestaande CodeKit-configuratie. Bewerk dist/ en minified bestanden nooit handmatig. Pauzeer alleen dit project bij bulkwijzigingen en activeer het na afloop weer.
- Houd output escaped; alleen vertrouwde, door WordPress beheerde rijke tekst en eigen component-HTML mogen raw worden weergegeven.
- Geen automatische verstopte inhoud of verplichte animaties. Zonder JS blijft inhoud bereikbaar; respecteer reduced motion.
- Behoud ongerelateerde wijzigingen. Geen automatische updates vanuit Skeletor of naar klantprojecten.

## Oplevering

Volg docs/QA.md. Controleer ook admin/login, 404, lege zoekresultaten, submenu's en slidergrenzen. Rapporteer precies wat gecontroleerd is. Iedere wijziging aan themacode krijgt een versie via `python3 scripts/theme-release.py --bump patch --change "Concrete wijziging"`; minor voor functionaliteit en major voor incompatibiliteit. Voer `python3 scripts/theme-release.py --check --base <basis-ref>` uit. CI controleert releases bij pushes en pull requests. Houd lockfiles actueel als afhankelijkheden veranderen.

## Verdere aanscherping

Werk blijvende projectafspraken bij in deze bestanden. Het project is een template voor zelfstandige klantthema's, geen parent theme en geen nieuwe variant van Site Factory.

## Hergebruik vanaf 1.2.0

Lees docs/MODULES.md bij uitbreiding. Behoud ook bij optionele modules de volledige gedragsketen: schema, presentatie, assets, rechten, query-/privacyscope en regressietests. Geen Theme-adminpaneel toevoegen om modulekeuzes zichtbaar te maken. Website-inhoud is een inhoudsdocument, geen ontwerpbouwer. Nieuwe Figma-composities en externe plugins blijven een eigen controle nodig hebben.

## Opbouw vanaf 1.3.0

Lees docs/OPBOUW.md bij iedere ontwerp-/strookwijziging. Behoud de gedeelde Sections-presentatieketen en het onderscheid tussen strookruimte, collectieruimte en kaartpadding. Overerving mag expliciet nee, nul of een lege selectie niet vervangen. Beoordeel compositie, CTA-verdeling en beelden per Figma-ontwerp; automatiseer geen willekeurige afwisseling. Algemene klantteksten horen in Website-inhoud; ontwerpkeuzes blijven code.

## Kleine afwerkingen vanaf 1.4.0

Behoud de footer-flexopbouw, de complete slider-schilderruimte/masker/pijlketen en responsive afbeeldingclasses. Verwijder width/height niet als oplossing voor vervorming; de CSS-breedte en -hoogte moeten samen meeschalen. Sliderpijlen die niet bruikbaar zijn blijven onzichtbaar met behoud van hun ruimte, zodat de andere pijl niet verspringt. Kaartverhoudingen staan centraal (standaard 3:2, alternatief 3:4); neem geen oude beeldvorm over zonder de rendergeometrie te controleren. Gebruikersfeedback 30 oktober 2026.

Eigen megamenupanelen gebruiken mega-dropdown-panel met de bestaande Sass-opmaak en data-dropdown-panel. Voeg daar geen dropdown-menu-class aan toe: die activeert ook Bootstraps gedelegeerde toetsenbordhandler. Gewone Bootstrap-dropdowns behouden hun eigen markup/API.

## Website-inhoud vanaf 1.5.0

Lees docs/WEBSITE-INHOUD.md bij nieuwe sites en wijzigingen aan centrale inhoud. Behoud Skeletors verzorgde tabbladen, invulhulp, inklapbare groepen en één Alles opslaan-actie. Geen tussenpagina naar de algemene berichteditor. Alleen werkelijk gebruikte inhoudsvelden; ontwerp blijft code. Behoud veldkeys, bestaande waarden, moduleafhankelijkheden en de volledige rechten-/validatieketen. Gebruikersfeedback 30 oktober 2026.

## Standaard WordPress-inhoud

Blanco gebruikt standaard geen Gutenberg, WordPress-berichten (post), reacties of pingbacks. Pagina’s en eigen inhoudstypen gebruiken de klassieke bewerkpagina met ACF; ook de blok-widgeteditor staat uit. Behoud gewone inhoudsvelden en bestaande inhoud. Gebruik de normale WordPress/TinyMCE-tekstweergave; laad geen frontend-Reboot of globale frontendstijl in de klassieke editor. Behoud WordPressDefaults, de verborgen beheeronderdelen en gesloten inzendroutes. Maak terugkerende inhoud als site-eigen berichttype; sluit alleen die typen aan op collecties en AJAX-archieven. Geen standaard post-archief of demo-berichten toevoegen bij nieuwe sites. Opschonen van bestaande inhoud is een aparte, expliciete opdracht; thema-activatie verwijdert niets. Gebruikersfeedback 30 oktober 2026.

## Websitebeheer

Installeer bij nieuwe sites de losse Emonks Dashboard/Websitebeheer-plugin volgens docs/WEBSITEBEHEER.md. Houd Blanco-uitleg in WorkspaceIntegration en src/help/customer-guides.php. Toon uitsluitend beschikbare modules en links waarvoor de gebruiker rechten heeft. Geen ontbrekende geschiedenisfunctie of ontwerpinstellingen beschrijven.

## Centrale wijzigingen en datumvelden

Behoud ContentHistory, Cache en DateColumns bij nieuwe sites. Lees docs/GESCHIEDENIS-CACHE-DATUMS.md. Herstel mag recentere inhoud nooit overschrijven en moet alle rechten/schema-/validatiecontroles vóór opslag uitvoeren. Gedeelde wijzigingen verversen cache hoogstens één keer na opslag. Datumkolommen volgen echte ACF-datumvelden; registreer daarvoor geen standaard inhoudstype.

## Cropkeuzes bij nieuwe sites

Lees docs/AFBEELDINGEN-EN-CROPS.md vóór beeldrollen of Figma-templates aanpassen. Kies per rol bewust de verhouding en koppel images, image_size_ratios en de image-helper aan elkaar. De cropper kiest opgeslagen uitsnede → focuspunt → midden; hij interpreteert Figma niet. Controleer echte desktop-/mobielcomposities en leg afwijkende beeldrollen vast.

## Eindcontrole en afhankelijkheden

Gebruik scripts/verify-starter.py en docs/START-NIEUWE-SITE.md. De actuele audit staat in docs/AUDIT-2026-10-31.md. De galerij gebruikt PhotoSwipe (MIT), zonder betaalde sleutel; behoud zoom, thumbnails, toetsenbord, mobiel gedrag en de afbeeldingslink zonder JS. Lees docs/AFHANKELIJKHEDEN.md voor de afzonderlijke ACF Pro-/Font Awesome Pro-controle.


## Automatische browsercontrole

Voer bij wijzigingen aan menu’s, header, filters, sliders, galerij of footer ook `npm run test:browser` uit op een lokale WordPress-installatie. De tijdelijke fixtures, installatiepaden, desktop-/mobielscenario’s, rapportage en opruimopdracht staan in [docs/BROWSERTESTS.md](docs/BROWSERTESTS.md). De PHP-/Node-controleopdracht voert deze browsercheck niet automatisch uit.


## Nieuwe sites starten en pluginselectie

Lees docs/STARTSCRIPT.md en gebruik scripts/start-site.py vanuit de schone Blanco-bron. Overschrijf geen bestaand klantthema en kopieer geen database, uploads, mu-plugins, projectgegevens of licentiegegevens uit de demo. Bij een nieuwe site met formulieren mag Fluent Forms (fluentform) worden geïnstalleerd; bij meertaligheid Polylang (polylang). Gebruikersinstructie 31 oktober 2026. Dit is geen opdracht om deze plugins overal aan te zetten. Bestaande plugins en andere vertaalopzetten niet stilzwijgend vervangen. Talen, centrale vertaalde inhoud, formulieren en aflevering blijven projectinrichting en projecttests.


## Figma-startcheck vóór maatwerk

Lees docs/FIGMA-STARTCHECK.md en leg projectkeuzes vast in ONTWERP.md: Figma-bronnen, palet, typografie/fonts, containers/raster, afstanden, beeldrollen/crops en componenttoestanden. Het startscript maakt per site een verse checklist uit docs/templates/ONTWERP.md; kopieer geen ingevuld ontwerpdocument uit een ander project en overschrijf geen bestaande keuzes. Behoud de centrale codebronnen en bestaande opbouw-/cropregels. Starterwaarden zijn geen afgeleide Figma-keuzes. Noteer open punten eerlijk; de checklist is geen extra toestemmingsstap en geen reden om onafhankelijk geautoriseerd werk stil te leggen.


## Technische oplevercontrole

Gebruik na het vullen van een nieuwe site ook `npm run audit:site -- --url <basis-url>` volgens docs/OPLEVERCONTROLE.md. Voeg belangrijke niet-gelinkte pagina’s expliciet toe en beoordeel fouten, aandachtspunten en niet-gecontroleerde scope eerlijk. De scan gebruikt een eigen anoniem browserprofiel en verstuurt geen formulieren. Rapporteer geen volledige sitegoedkeuring op basis van een beperkte of afgebroken scan. Houd rapporten in output/ of een eigen rapportmap en neem ze niet mee naar productie. Functionele browserchecks, Figma-vergelijking, formulieren/mail en talen blijven afzonderlijke controles.


## Video-popup

Lees docs/VIDEO-POPUP.md bij video’s. Behoud provider-validatie, referrer policy, directe link, optionele eigen poster en het stoppen/verwijderen van de actieve player bij sluiten of wisselen. De video-module is optioneel; popup vraagt de galerijmodule. Geen externe thumbnails of spelers laden vóór openen in popupmodus. Inline is een bewuste codekeuze. Controleer daadwerkelijke providerweergave en eventuele toestemming per project; browserfixtures met nagebootste providerframes bewijzen alleen de lokale werking.
