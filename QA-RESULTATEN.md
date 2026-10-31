# Koch Notarissen — uitgevoerde controle

31 oktober 2026, thema 1.14.0, zelfstandige WordPress-site https://koch.tst:8890/.

## Geslaagd

- 75 syntax-, Node-, PHP-/WordPress-integratie- en releasechecks; geen mislukte checks. Gebruikt scripts/verify-starter.py. Eigen teksten worden in de lege-resultaat-/404-tests daadwerkelijk gecontroleerd; de croptest decodeert PNG en WebP en blijft de echte kleurpixels controleren.
- 23 browsercontroles geslaagd, één bewust overgeslagen desktop-exemplaar van de mobiele beheerbalktest. Desktop 1440×1000 en mobiel 390×844; mega-dropdown, gewone dropdown, takeover, toetsenbord/focus/Escape, mobiele submenu’s, static/fixed/reveal, lege pagina/footer, ingelogde menuknop, slidergrenzen, PhotoSwipe, AJAX/URL/privacyscope en video-popupgedrag. Tijdelijke fixtures opgeruimd. Rapport: output/playwright/report/index.html.
- Technische paginascan: 37 unieke URL’s, 74 desktop-/mobielweergaven, 37 gecontroleerde interne links en 356 beeldverwijzingen. 0 fouten en 0 aandachtspunten; geen bereikte scanlimieten. Rapport: output/delivery-audit-mamp/index.html.
- Werkelijke homepage en Onroerend goed visueel bekeken op desktop en mobiel, inclusief geladen beelden. Vier rechtsgebiedkleuren en overerving naar Woning kopen gecontroleerd in berekende CSS. Eén H1 en geen horizontale overloop op de gecontroleerde eigen pagina’s. Mobiele footer hersteld door Bootstrap-gutters correct aan te sluiten; bovenbalk gebruikt de bestaande headerhoogtemeting.
- Login HTTP 200, anoniem beheer HTTP 302 naar login, niet-bestaande URL HTTP 404, lege zoekopdracht met onvindbare term HTTP 200 en eigen melding.
- Eigen Fluent Forms-formulier weigert lege verplichte velden. Ingevulde testaanvraag gaf de zichtbare succesmelding én één opgeslagen inzending; uitsluitend die testinzending is daarna via de gescopeerde plugin-API opgeruimd. Nul overgebleven testinzendingen. Uitgaande mail lokaal geblokkeerd; geen echte aflevering getest.
- Alle twaalf CodeKit-entrypoints gebouwd, nul bouwfouten. Latere SCSS-afwerkingen gericht opnieuw gebouwd. Bekende Sass-deprecaties blijven waarschuwingen. Project na bulkwijzigingen weer ingeschakeld.
- Releasecontrole: python3 scripts/theme-release.py --check --base 92dfefa geslaagd; git diff --check schoon.

## Opmerkingen en grenzen

De eerste paginascan liep samen met tijdelijke browserfixtures en vond zes 404’s op inmiddels opgeruimde fixturepagina’s. Het definitieve rapport hierboven is gemaakt nadat de suites klaar waren. Logo-/SVG-afmetingen en te zware beeldvarianten zijn werkelijk hersteld; geen verhoogd beeldbudget om waarschuwingen te onderdrukken. Oorspronkelijke uploads blijven bestaan.

De scan onderzoekt geen echte e-mailaflevering, productiehosting, externe diensten of volledige toegankelijkheid. Geen fysieke touchscreenproef of afzonderlijke Safari-/Firefox-ronde. Mobiele frames en enkele definitieve teksten/teamgegevens ontbreken in de aangeleverde Figma-inhoud; de site bevat daar bewust conceptinhoud. Dossierlink, juridische documenten, definitieve content, pluginrechten/licenties en productie-mailinrichting blijven projectmatige opleverpunten. De vaste MAMP-host koch.tst is actief, inclusief HTTPS, nette binnenpagina-routes en CodeKit-koppeling. De tijdelijke ontwikkelserver op poort 8893 is gestopt. Home en binnenpagina geven HTTP 200; Blanco bleef HTTP 200 geven. De 23 browsercontroles en de volledige paginascan zijn opnieuw op het vaste MAMP-adres uitgevoerd.

## Opnames

- output/koch-home-desktop.png en output/koch-home-full.png
- output/koch-home-mobile.png
- output/koch-onroerend-desktop.png en output/koch-onroerend-mobile.png

Rapporten/opnames blijven onder output/ en horen niet in productie.
