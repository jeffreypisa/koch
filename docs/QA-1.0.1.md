# Controle-uitkomsten — Blanco 1.0.1

Datum: 30 oktober 2026. Lokale site: https://blanco.tst:8890. Neutrale demonstratie, nog geen Figma-ontwerp.

## Gecontroleerd

- 21 geslaagde WordPress/Timber-rendercontroles via tests/smoke.php: zes stroken, volledige pagina’s, twee sliders, unieke IDs, responsive afbeeldingen, lege invoer, URL-/tekstescaping (ook knoplinks met meerdere queryparameters) en ontbreken van optiespagina’s.
- PHP-syntaxcontrole van de eigen PHP-bronnen en de overgenomen componenten geslaagd; JavaScript-syntax van de gegenereerde bundles geslaagd.
- CodeKit bouwde alle vier entrypoints zonder fouten. Waarschuwingen betreffen de bestaande Sass-imports en Bootstrap-verouderingsmeldingen. JavaScript had bij de laatste build geen syntax-/lintmeldingen.
- Composer-manifest en lock geldig. De oude lokale Composer-tool geeft eigen verouderingsmeldingen en een algemene waarschuwing over de uit Skeletor vastgepinde Timber-devversie; er is geen dependency-update uitgevoerd.
- ACF toevoegen, volgorde wijzigen en opslaan getest via de WordPress/ACF-API op tijdelijke conceptinhoud. Die concepten zijn naar de prullenbak verplaatst.
- ACF toont één inhoudsveldgroep voor pagina’s; nul optiespagina’s.
- Homepage, binnenpagina, componenten, berichtenoverzicht, detail, contact en 404 in de browser bekeken op desktop (1440 px) en smal mobiel (390 px). Geen horizontale overflow in de beoordeelde weergaven; één h1 per pagina.
- Desktop- en mobielmenu, submenu en Escape getest. Accordion opent en slider bereikt de laatste groep. Zes kaarten geven op desktop twee dots en op mobiel zes dots. Tweede slider met één kaart toont geen onbruikbare bediening.
- Na het splitsen van de assets opnieuw mobielmenu, laatste slide en accordion getest; geen nieuwe browserconsolefouten.
- Sliderassets ontbreken op de homepage en zijn aanwezig en werkend op de componentenpagina.
- Laad meer getest met categorie en zoekterm samen: 13 resultaten, 13 unieke URL’s, laatste knop verdwijnt. De gevonden dubbele resultaten bij gelijke datums zijn opgelost met datum + ID als vaste sortering. De gecodeerde ampersand in paginalinks is eveneens gecorrigeerd.
- Lege zoekresultaten geven een bruikbare melding.
- HTTP 200 voor pagina’s en detail; 404 voor ontbrekende route; wp-login.php geeft 200; wp-admin verwijst naar login (302).
- Noindex actief. Uitgaande wp_mail op blanco.tst geblokkeerd door de lokale mu-plugin buiten het thema.

## Grenzen van de controle

- De WordPress-editor achter een ingelogde browsersessie is niet visueel bediend. Het toevoegen, herschikken en opslaan is via de ACF-API gecontroleerd; drag-and-drop in de editor blijft een handmatige controle.
- Werking zonder JavaScript en reduced motion is in de bron ondersteund en beoordeeld, maar niet met uitgeschakelde JavaScript of media-emulatie in de browser getest.
- Hover-/focusstijlen zijn aanwezig; submenu/Escape is bediend. Dit is geen volledige toegankelijkheidsaudit of schermlezertest.
- Er is nog geen echt Figma-ontwerp, contactformulier, WooCommerce, meertaligheid of maatwerkberichttype toegevoegd. De eerste echte Figma-pagina blijft de volgende inhoudelijke toets.
- Geen productiepublicatie, externe repository of automatische verbinding met Skeletor aangemaakt.

## Bewijs

Lokale screenshots staan onder output/qa/ en worden niet in Git meegenomen:

- blanco-home-desktop.jpg
- blanco-home-mobile.jpg
- blanco-components-mobile.jpg

## Projectoverdracht

Eigen werkinstructies staan in AGENTS.md. Codex heeft geen beschikbare tool voor het toevoegen van een project; de native appbediening is voor Codex geblokkeerd. De gebruiker moet deze map zelf aan de zijbalk toevoegen. Het thema en de lokale Git-basis zijn daarvoor gereed.
