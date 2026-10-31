# Changelog

Wijzigingen per Blanco-release. `releases.json` is de bron; maak releases met `scripts/theme-release.py`.

## 1.15.4 — 2026-10-31

- Verfijn Figma-responsive gedrag, animeer hamburger en outlineknoppen en verbeter formulier- en linkinteracties

## 1.15.3 — 2026-10-31

- Geef kaarten een zachte hoverlift en schaduw met subtiele beeldzoom binnen de bestaande uitsnede

## 1.15.2 — 2026-10-31

- Laat volledige strookinhoud consequent en eenmalig infaden bij scrollen, met behoud van reduced motion en bereikbaarheid

## 1.15.1 — 2026-10-31

- Voeg subtiele menu-, kleur-, tab- en strookanimaties toe met directe reduced-motion- en focusondersteuning

## 1.15.0 — 2026-10-31

- Maak rechtsgebieden echte Bootstrap-tabs met eigen foto, links en kleurvlak; laat brede foto's en achtergronden schermbreed doorlopen

## 1.14.2 — 2026-10-31

- Lijn de ronde Koch-strookvormen uit op het Figma-raster en voorkom overlap met aangrenzende stroken

## 1.14.1 — 2026-10-31

- Koch-rechtsgebieden openen het schermvullende Figma-menu met vier kleurthema's, onderwerpkeuze en toetsenbordbediening

## 1.14.0 — 2026-10-31

- Koch Notarissen: Figma-ontwerp met kleurthema per rechtsgebied, bewerkbare maatwerkstroken, lokale fonts en aanvraagformulier

## 1.13.1 — 2026-10-31

- Beperk tijdelijke menutoewijzingen tot browseraanvragen zodat het opruimen van browserfixtures echte header- en footermenu’s niet meer loskoppelt.
- Controleer bij fixture-opruiming dat opgeslagen menutoewijzingen ongewijzigd blijven.

## 1.13.0 — 2026-10-31

- Voeg de optionele YouTube-/Vimeo-popup uit Skeletor toe met eigen voorvertoning, directe videolink en inline codevariant.
- Laad alleen de actieve video, stop bij sluiten of wisselen en controleer providers, referrer policy, mobiel gedrag en focusherstel.

## 1.12.0 — 2026-10-31

- Voeg een lokale technische oplevercontrole met HTML-/JSON-rapport toe voor interne links, ontbrekende of kapotte beelden, beeldgewicht en ontbrekende HTML-afmetingen.
- Controleer werkelijk gekozen responsive beelden, lazy loading en CSS-achtergronden op desktop en mobiel, met begrensde veilige crawl en zichtbare uitsluitingen.

## 1.11.0 — 2026-10-31

- Voeg een vaste Figma-startcheck toe voor palet, typografie, containers, afstanden, componenttoestanden en beeldrollen/crops op de bestaande Blanco-basis.
- Geef ieder nieuw project via het startscript een eigen lege ONTWERP.md met projectgegevens; eerdere ontwerpkeuzes worden niet gekopieerd of overschreven.

## 1.10.0 — 2026-10-31

- Voeg een lokaal startscript toe dat een schone zelfstandige themakopie benoemt, afhankelijkheden installeert en twaalf CodeKit-entrypoints bouwt.
- Ondersteun optionele Fluent Forms-/Polylang-installatie en bewuste activering met lege homepage, basismenu en projectoverdracht; bestaande inhoud en themamappen blijven beschermd.

## 1.9.0 — 2026-10-31

- Voeg echte Playwright-browsercontroles toe voor desktop en mobiel: menuvarianten, headergedrag, slider, PhotoSwipe, AJAX-filtering en footer op een lege pagina.
- Maak geïsoleerde lokale WordPress-fixtures met automatische opruiming, herstelopdracht en HTML-rapport met screenshots en traces bij fouten.

## 1.8.0 — 2026-10-31

- Eindcontrole: mobiele menuknop en vaste headers houden rekening met de WordPress-beheerbalk, ook wanneer die mobiel wegscrollt.
- Ongeconfigureerde eigen archieven geven een nette 404; de standaardblogfeed is gesloten zonder eigen feeds te blokkeren.
- LightGallery vervangen door PhotoSwipe 5.4.4 onder MIT, met zoom, thumbnails, toetsenbord en mobiel gedrag zonder betaalde sleutel.
- Volledige controleopdracht, actuele installatie-/builddocumentatie en nieuwe-sitechecklist toegevoegd; tests werken ook na hernoemen van de themamap.

## 1.7.1 — 2026-10-30

- Cropper-handleiding verduidelijkt en de cropkeuze, beeldrollen en verplichte Figma-inrichting voor nieuwe sites expliciet gedocumenteerd.

## 1.7.0 — 2026-10-30

- Wijzigingsgeschiedenis en veilig herstellen toegevoegd voor Website-inhoud, met auteurs, verschillen en conflict-/schema-/rechtencontrole.
- Gedeelde inhoud en sjablonen verversen cache maximaal één keer na opslag, met SiteGround-koppeling.
- Werkelijke ACF-datumvelden krijgen sorteerbare beheerkolommen zonder ontbrekende items of dubbele rijen te verliezen.

## 1.6.0 — 2026-10-30

- Zelfstandige Emonks Dashboard/Websitebeheer-plugin aangesloten met dashboardlink naar Website-inhoud en Blanco-specifieke klantinstructies.
- Handleidingen volgen gebruikersrechten en actieve modules; installatie van de aparte plugin vastgelegd voor nieuwe Blanco-sites.

## 1.5.4 — 2026-10-30

- Onbruikbare sliderpijlen verbergen aan het begin en einde, met behoud van ruimte zodat de overige pijl niet verspringt.

## 1.5.3 — 2026-10-30

- Normale WordPress/TinyMCE-tekstweergave hersteld door de globale frontend-editorstylesheet niet meer te laden; tekstvak en ACF-stroken behouden.

## 1.5.2 — 2026-10-30

- Gutenberg standaard uitgeschakeld voor pagina’s, eigen berichttypen en widgets; klassieke bewerkpagina met ACF behouden.

## 1.5.1 — 2026-10-30

- Standaard WordPress-berichten uitgeschakeld voor beheer, publieke selecties en REST; nieuwe sites gebruiken eigen berichttypen.
- Reacties en pingbacks gesloten, beheermenu’s verborgen en commentaarinzendingen via REST en XML-RPC geblokkeerd.
- Standaardblogconfiguratie verwijderd en inhouds-/presentatietests onafhankelijk gemaakt van demo-berichten.

## 1.5.0 — 2026-10-30

- Website-inhoud hersteld met Skeletors tabbladen, invulhulp, inklapbare veldgroepen en één opslagactie op Blanco’s bestaande inhoudsdocument.
- Expliciete inhoudsallowlist, moduleafhankelijkheid, rechtencontrole en regressietests voor veilige gezamenlijke opslag.
- De complete beheerervaring vastgelegd als standaard voor nieuwe Blanco-sites.

## 1.4.0 — 2026-10-30

- Laat de footer met CSS-flex en dynamische schermhoogte aansluiten bij korte en lege pagina’s.
- Behoud responsive beeldgedrag bij kaartclasses en gebruik centrale kaartverhoudingen 3:2 en 3:4 zonder vervorming.
- Neem Skeletors zachte sliderranden, gecompenseerde schilderruimte en conditionele zijpijlen over met focus- en rasteruitzonderingen.
- Begrens megamenugutters op de desktopgrens en scheid de toetsenbordafhandeling van eigen megamenupanelen en Bootstrap-dropdowns.
- Breid regressies en afwerkingsafspraken uit voor footer, ratio’s, slidergeometrie en menutoetsen.

## 1.3.0 — 2026-10-30

- Voeg gedeelde presentatie voor hero, stroken en slotinhoud toe met effectieve achtergrondvergelijking, media-uitzonderingen en afhandeling van lege inhoud.
- Hergebruik collectieafstanden, kaartcontrast, redactionele tekstritmes en een centrale schaalbare typografieschaal.
- Maak sliderbediening per schermbreedte compleet en ondersteun slider op mobiel met raster op desktop.
- Maak algemene klantteksten bewerkbaar en borg de opbouwafspraken met documentatie en regressietests.

## 1.2.0 — 2026-10-30

- Voeg openbare collectiestroken, breadcrumbs, actieve archiefmenu’s, artikelgegevens, gerelateerde inhoud en centrale website-inhoud toe.
- Behoud gedeelde sjablonen, inhoudsnavigatie, video, animaties, meldingenbalk en Fluent Forms-presentatie als optionele modules zonder Thema-paneel.
- Versterk assetcache, ACF-modelscheiding, editorhulp, afbeeldingpresentatie, strookafstand en herhaalbare kwaliteitscontroles.

## 1.1.0 — 2026-10-30

- Behoud Skeletors mega-dropdown, dropdown, takeover en mobiele menupanelen, inclusief scrollende header en toetsenbordbediening; configuratie in code.
- Neem de bestaande AJAX-filterinterface en querybouw over met zoeken, sorteren, actieve filters, tellingen en laadmodi vanuit vertrouwde projectconfiguratie.
- Voeg zoeken in ACF-stroken, niet-destructieve uitsnedes met cropeditor, veilige SVG-uploads en optionele galerij-lightbox toe.

## 1.0.1 — 2026-10-30

- Behoud meerdere queryparameters in knoplinks door URL's slechts eenmaal te escapen; voeg een renderregressiecontrole toe.

## 1.0.0 — 2026-10-30

- Zelfstandig Timber/Twig-thema zonder Thema-instellingen, met zes ACF-inhoudsstroken.
- Header met mobiel menu en submenu’s; herbruikbare slider en accordion uit Skeletor vereenvoudigd.
- Responsive WordPress-afbeeldingen, archief, zoeken, categoriefilter en Laad meer met stabiele sortering.
- Eigen CodeKit-build, lockfiles, releasebeheer, werkinstructies en rendercontroles.
